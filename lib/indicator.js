import Clutter from 'gi://Clutter';
import GObject from 'gi://GObject';
import St from 'gi://St';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as ModalDialog from 'resource:///org/gnome/shell/ui/modalDialog.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';
import { MusicPlayer } from './musicPlayer.js';

const GUIDE_TEXT =
    "It's snowing on your desktop! Here's what you can do:\n\n" +
    '•  Roll a snowball: slide your mouse sideways over snow\n' +
    '•  Push it: roll one snowball into another\n' +
    '•  Carry it: hold the left mouse button on a snowball and drag\n' +
    '•  Build a snowman: stack three snowballs\n' +
    '•  Make snow fly: drag a window\n' +
    '•  Hang fairy lights: ❄ menu → Fairy lights\n' +
    '•  Freeze your windows: ❄ menu → Frozen window edges';

export const GuideDialog = GObject.registerClass(
    class GuideDialog extends ModalDialog.ModalDialog {
        _init() {
            super._init({ destroyOnClose: true, styleClass: 'winter-guide-dialog' });
            this.contentLayout.add_child(new St.Label({
                text: 'Welcome to WinterIsComing ❄',
                style_class: 'winter-guide-title',
            }));
            const body = new St.Label({
                text: GUIDE_TEXT,
                style_class: 'winter-guide-body',
            });
            body.clutter_text.line_wrap = true;
            this.contentLayout.add_child(body);
            this.addButton({
                label: 'OK',
                action: () => this.close(),
                key: Clutter.KEY_Escape,
                default: true,
            });
        }
    }
);

export const WinterIndicator = GObject.registerClass(
    class WinterIndicator extends PanelMenu.Button {
        _init(ext) {
            super._init(0.0, 'WinterIsComing');
            this._ext = ext;
            this._musicSettings = ext._settings;
            this._musicPlayer = new MusicPlayer(this._musicSettings, ext.path);
            this._musicSettingsChangedIds = [
                this._musicSettings.connect('changed::music-volume', () => {
                    this._musicPlayer?.setVolume(this._musicSettings.get_double('music-volume'));
                }),
                this._musicSettings.connect('changed::music-track-uri', () => {
                    this._musicPlayer?.stop();
                    if (this._musicSettings.get_boolean('music-autoplay') && this._hasMusicTrack())
                        this._musicPlayer?.play();
                    this._syncMusicLabel();
                }),
            ];

            const label = new St.Label({
                text: '❄',
                y_align: Clutter.ActorAlign.CENTER,
                style_class: 'winter-indicator-label',
            });
            this.add_child(label);
            this._buildMenu();

            if (this._musicSettings.get_boolean('music-autoplay') && this._hasMusicTrack()) {
                this._musicPlayer.play();
                this._syncMusicLabel();
            }
        }

        _hasMusicTrack() {
            return Boolean(
                this._musicSettings?.get_string('music-track-uri') ||
                this._musicPlayer?.defaultUri
            );
        }

        _addChoiceSubmenu(title, choices, onSelect) {
            const sub = new PopupMenu.PopupSubMenuMenuItem(title);
            const items = new Map();
            for (const [key, label] of choices) {
                const item = new PopupMenu.PopupMenuItem(label);
                item.connect('activate', () => onSelect(key));
                sub.menu.addMenuItem(item);
                items.set(key, item);
            }
            this.menu.addMenuItem(sub);
            return items;
        }

        _syncChoiceMap(items, current) {
            for (const [key, item] of items.entries()) {
                item.setOrnament(key === current ? PopupMenu.Ornament.DOT : PopupMenu.Ornament.NONE);
            }
        }

        _buildMenu() {
            this.menu.removeAll();
            this._pauseItem = new PopupMenu.PopupMenuItem(
                this._ext.paused ? 'Resume snow' : 'Pause snow'
            );
            this._pauseItem.connect('activate', () => {
                this._ext.togglePaused();
                this._pauseItem.label.text = this._ext.paused ? 'Resume snow' : 'Pause snow';
            });
            this.menu.addMenuItem(this._pauseItem);

            this._amountItems = this._addChoiceSubmenu(
                'Snow amount',
                [['light', 'Light'], ['medium', 'Medium'], ['heavy', 'Heavy']],
                (key) => {
                    this._ext.setSnowAmount(key);
                    this._syncChoiceMap(this._amountItems, this._ext.snowAmount);
                }
            );

            this._snowStyleItems = this._addChoiceSubmenu(
                'Snow style',
                [['classic', 'Soft flakes'], ['crystal', 'Star crystals'], ['flurry', 'Sparkle flurry']],
                (key) => {
                    this._ext.setSnowStyle(key);
                    this._syncChoiceMap(this._snowStyleItems, this._ext.snowStyle);
                }
            );

            this._lightsItem = new PopupMenu.PopupSwitchMenuItem('Fairy lights ✨', this._ext.lightsOn);
            this._lightsItem.connect('toggled', (_item, state) => this._ext.setLightsOn(state));
            this.menu.addMenuItem(this._lightsItem);

            this._frostItem = new PopupMenu.PopupSwitchMenuItem('Frozen window edges 🧊', this._ext.frostOn);
            this._frostItem.connect('toggled', (_item, state) => this._ext.setFrostOn(state));
            this.menu.addMenuItem(this._frostItem);

            this._frostStyleItems = this._addChoiceSubmenu(
                'Frost style',
                [['frosted', 'Frosted glass'], ['crystalline', 'Ice crystals'], ['blizzard', 'Heavy snow rim']],
                (key) => {
                    this._ext.setFrostStyle(key);
                    this._syncChoiceMap(this._frostStyleItems, this._ext.frostStyle);
                }
            );

            this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
            this._musicItem = new PopupMenu.PopupMenuItem('Play selected song');
            this._musicItem.connect('activate', () => {
                if (this._musicPlayer?.playing) this._musicPlayer.pause();
                else this._musicPlayer?.toggle();
                this._syncMusicLabel();
            });
            this.menu.addMenuItem(this._musicItem);

            const stopMusicItem = new PopupMenu.PopupMenuItem('Stop music');
            stopMusicItem.connect('activate', () => {
                this._musicPlayer?.stop();
                this._syncMusicLabel();
            });
            this.menu.addMenuItem(stopMusicItem);

            const clearItem = new PopupMenu.PopupMenuItem('Clear snow');
            clearItem.connect('activate', () => this._ext.clearSnow());
            this.menu.addMenuItem(clearItem);
            const guideItem = new PopupMenu.PopupMenuItem('How to play');
            guideItem.connect('activate', () => this._ext.showGuide());
            this.menu.addMenuItem(guideItem);
            const prefsItem = new PopupMenu.PopupMenuItem('Preferences');
            prefsItem.connect('activate', () => this._ext.openPreferences());
            this.menu.addMenuItem(prefsItem);
            this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
            const quitItem = new PopupMenu.PopupMenuItem('Quit');
            quitItem.connect('activate', () => Main.extensionManager.disableExtension(this._ext.uuid));
            this.menu.addMenuItem(quitItem);
            this.syncState();
        }

        _syncMusicLabel() {
            if (!this._musicItem || !this._musicSettings) return;
            const hasTrack = this._hasMusicTrack();
            const isDefault = !this._musicSettings.get_string('music-track-uri') && Boolean(this._musicPlayer?.defaultUri);
            this._musicItem.label.text = !hasTrack
                ? 'Choose a song in Preferences'
                : (this._musicPlayer?.playing
                    ? 'Pause music'
                    : (isDefault ? 'Play Merry Christmas' : 'Play selected song'));
            this._musicItem.setSensitive(hasTrack && Boolean(this._musicPlayer?.available));
        }

        syncState() {
            if (!this._ext) return;
            this._syncChoiceMap(this._amountItems, this._ext.snowAmount);
            this._syncChoiceMap(this._snowStyleItems, this._ext.snowStyle);
            this._syncChoiceMap(this._frostStyleItems, this._ext.frostStyle);
            if (this._lightsItem && this._lightsItem.state !== this._ext.lightsOn)
                this._lightsItem.setToggleState(this._ext.lightsOn);
            if (this._frostItem && this._frostItem.state !== this._ext.frostOn)
                this._frostItem.setToggleState(this._ext.frostOn);
            this._syncMusicLabel();
        }

        destroy() {
            if (this._musicSettings && this._musicSettingsChangedIds) {
                for (const id of this._musicSettingsChangedIds)
                    this._musicSettings.disconnect(id);
            }
            this._musicSettingsChangedIds = null;
            this._musicPlayer?.destroy();
            this._musicPlayer = null;
            this._musicSettings = null;
            this._ext = null;
            super.destroy();
        }
    }
);
