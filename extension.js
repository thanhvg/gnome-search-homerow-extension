// SPDX-FileCopyrightText: 2011 Maxim Ermilov <zaspire@rambler.ru>
// SPDX-FileCopyrightText: 2011 Giovanni Campagna <gcampagna@src.gnome.org>
// SPDX-FileCopyrightText: 2017 Florian Müllner <fmuellner@gnome.org>
// SPDX-FileCopyrightText: 2019 Marco Trevisan (Treviño) <mail@3v1n0.net>
// SPDX-FileCopyrightText: 2020 Thun Pin <thunpin@gmail.com>
//
// SPDX-License-Identifier: GPL-2.0-or-later

import Clutter from 'gi://Clutter';
import St from 'gi://St';

import * as Main from 'resource:///org/gnome/shell/ui/main.js'


export default class Extension {
  constructor() {
  }

  enable() {
    // const controlsManagerProto = SearchController.prototype;

    // Target the actual instance living in the UI
    const searchController = Main.overview.searchController;
    console.log('thanh start');
    if (!searchController) return;

    console.log('thanh patching');

    this._handleId = searchController._text.connect('captured-event',
      this._handleHomerow.bind(searchController));

  }

  _handleHomerow(entry, event) {

    console.log('thanh run');

    if (event.type() !== Clutter.EventType.KEY_PRESS)
      return Clutter.EVENT_PROPAGATE;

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
        console.log('thanh run', direction);
        this._searchResults.navigateFocus(direction);
        return Clutter.EVENT_STOP;
      }
    }

    return Clutter.EVENT_PROPAGATE;
  }

  disable() {
    if (this._handleId) {
      Main.overview.searchController._text.disconnect(this._handleId);
      this._myHandlerId = 0; // Reset it to avoid double-disconnecting
    }
  }
}
