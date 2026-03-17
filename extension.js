import Clutter from 'gi://Clutter';
import St from 'gi://St';

import * as Main from 'resource:///org/gnome/shell/ui/main.js'
import { InjectionManager } from 'resource:///org/gnome/shell/extensions/extension.js'


export default class Extension {
  constructor() {
    this._injectionManager = new InjectionManager()
  }

  enable() {
    // Target the actual instance living in the UI
    const searchController = Main.overview.searchController;
    // console.log('thanh start');
    if (!searchController) return;

    // console.log('thanh patching');

    this._handleId = searchController._text.connect('key-press-event',
      this._handleHomerow.bind(searchController));


    this._injectionManager.overrideMethod(searchController, 'reset', originalMethod => {
        return function(...args) {
          this._currentSelected = null;
          return originalMethod.call(this, ...args);
        };
    });

  }

  _handleHomerow(entry, event) {

    // console.log('thanh run');

    const symbol = event.get_key_symbol();
    const state = event.get_state();
    const isCtrl = (state & Clutter.ModifierType.CONTROL_MASK) !== 0;

    if (isCtrl) {
      let direction = null;

      switch (symbol) {
        case Clutter.KEY_j: direction = St.DirectionType.DOWN; break;
        case Clutter.KEY_k: direction = St.DirectionType.UP; break;
        case Clutter.KEY_l: direction = St.DirectionType.TAB_FORWARD; break;
        case Clutter.KEY_h: direction = St.DirectionType.TAB_BACKWARD; break;
      }

      if (direction !== null) {
        // console.log('thanh run', direction, this._searchResults._defaultResult.toString());
        // this._searchResults.navigateFocus(direction);

        this._searchResults.navigate_focus(this._currentSelected || this._searchResults._defaultResult, direction, false);

        // console.log('thanh run done', direction, this._searchResults._defaultResult.toString());
        // console.log('thanh run done selectd', global.stage.get_key_focus().toString());

        this._currentSelected = global.stage.get_key_focus();

        // console.log('thanh run done selectd', this._currentSelected.toString());
        return Clutter.EVENT_STOP;

      }
    }

    return Clutter.EVENT_PROPAGATE;
  }

  disable() {
    this._injectionManager.clear()
    if (this._handleId) {
      Main.overview.searchController._text.disconnect(this._handleId);
      this._myHandlerId = 0; // Reset it to avoid double-disconnecting
    }
  }
}
