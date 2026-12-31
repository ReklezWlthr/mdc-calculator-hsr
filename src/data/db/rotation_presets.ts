// Generated from the comboTurnAbilities of https://github.com/fribbels/hsr-optimizer
// used under its license:
//
// MIT License
//
// Copyright (c) 2024 Fribbels
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.

import { TalentType } from '@src/domain/constant'

/** One character's own combo: how many of their turns it lasts, and how often each ability is used in it. */
export const RotationPresets: Record<string, { turns: number; counts: Partial<Record<TalentType, number>> }> = {
  // Dan Heng
  '1002': { turns: 3, counts: { [TalentType.SKILL]: 3, [TalentType.ULT]: 1 } },
  // Himeko
  '1003': { turns: 2, counts: { [TalentType.SKILL]: 2, [TalentType.ULT]: 1, [TalentType.TALENT]: 3 } },
  // Welt
  '1004': { turns: 2, counts: { [TalentType.SKILL]: 2, [TalentType.ULT]: 1 } },
  // Kafka
  '1005': { turns: 3, counts: { [TalentType.SKILL]: 3, [TalentType.ULT]: 1, [TalentType.TALENT]: 3 } },
  // Arlan
  '1008': { turns: 3, counts: { [TalentType.SKILL]: 3, [TalentType.ULT]: 1 } },
  // Herta
  '1013': { turns: 2, counts: { [TalentType.SKILL]: 2, [TalentType.ULT]: 1, [TalentType.TALENT]: 3 } },
  // Saber
  '1014': { turns: 3, counts: { [TalentType.BA]: 1, [TalentType.SKILL]: 2, [TalentType.ULT]: 1 } },
  // Archer
  '1015': { turns: 1, counts: { [TalentType.SKILL]: 5, [TalentType.ULT]: 1, [TalentType.TALENT]: 2 } },
  // Seele
  '1102': { turns: 1, counts: { [TalentType.SKILL]: 4, [TalentType.ULT]: 1 } },
  // Serval
  '1103': { turns: 2, counts: { [TalentType.SKILL]: 2, [TalentType.ULT]: 1 } },
  // Clara
  '1107': { turns: 2, counts: { [TalentType.SKILL]: 2, [TalentType.ULT]: 1, [TalentType.TALENT]: 4 } },
  // Sampo
  '1108': { turns: 3, counts: { [TalentType.SKILL]: 3, [TalentType.ULT]: 1 } },
  // Hook
  '1109': { turns: 4, counts: { [TalentType.SKILL]: 4, [TalentType.ULT]: 1 } },
  // Luka
  '1111': { turns: 3, counts: { [TalentType.BA]: 2, [TalentType.SKILL]: 1, [TalentType.ULT]: 1 } },
  // Topaz and Numby
  '1112': { turns: 4, counts: { [TalentType.BA]: 3, [TalentType.SKILL]: 1, [TalentType.ULT]: 1, [TalentType.TALENT]: 5 } },
  // Qingque
  '1201': { turns: 2, counts: { [TalentType.BA]: 2, [TalentType.SKILL]: 2, [TalentType.ULT]: 1, [TalentType.TALENT]: 2 } },
  // Jing Yuan
  '1204': { turns: 6, counts: { [TalentType.SKILL]: 6, [TalentType.ULT]: 2, [TalentType.TALENT]: 3 } },
  // Blade
  '1205': { turns: 4, counts: { [TalentType.BA]: 4, [TalentType.SKILL]: 1, [TalentType.ULT]: 1, [TalentType.TALENT]: 2 } },
  // Sushang
  '1206': { turns: 4, counts: { [TalentType.SKILL]: 4, [TalentType.ULT]: 1 } },
  // Yanqing
  '1209': { turns: 4, counts: { [TalentType.SKILL]: 4, [TalentType.ULT]: 1, [TalentType.TALENT]: 2 } },
  // Jingliu
  '1212': { turns: 5, counts: { [TalentType.SKILL]: 5, [TalentType.ULT]: 2 } },
  // Dan Heng • Imbibitor Lunae
  '1213': { turns: 3, counts: { [TalentType.BA]: 3, [TalentType.ULT]: 1, [TalentType.TALENT]: 2 } },
  // Xueyi
  '1214': { turns: 3, counts: { [TalentType.SKILL]: 3, [TalentType.ULT]: 1, [TalentType.TALENT]: 3 } },
  // Feixiao
  '1220': { turns: 2, counts: { [TalentType.SKILL]: 2, [TalentType.ULT]: 2, [TalentType.TALENT]: 4 } },
  // Yunli
  '1221': { turns: 1, counts: { [TalentType.SKILL]: 1, [TalentType.ULT]: 1, [TalentType.TALENT]: 2 } },
  // Moze
  '1223': { turns: 1, counts: { [TalentType.SKILL]: 1, [TalentType.ULT]: 1, [TalentType.TALENT]: 3 } },
  // March 7th (The Hunt)
  '1224': { turns: 3, counts: { [TalentType.BA]: 3, [TalentType.ULT]: 1, [TalentType.TALENT]: 3 } },
  // Fugue
  '1225': { turns: 3, counts: { [TalentType.BA]: 3, [TalentType.ULT]: 1 } },
  // Argenti
  '1302': { turns: 3, counts: { [TalentType.SKILL]: 3, [TalentType.ULT]: 4 } },
  // Dr. Ratio
  '1305': { turns: 3, counts: { [TalentType.SKILL]: 3, [TalentType.ULT]: 1, [TalentType.TALENT]: 5 } },
  // Black Swan
  '1307': { turns: 4, counts: { [TalentType.BA]: 2, [TalentType.SKILL]: 2, [TalentType.ULT]: 1 } },
  // Acheron
  '1308': { turns: 3, counts: { [TalentType.SKILL]: 1, [TalentType.ULT]: 3, [TalentType.TALENT]: 1 } },
  // Firefly
  '1310': { turns: 4, counts: { [TalentType.SKILL]: 4, [TalentType.ULT]: 1 } },
  // Misha
  '1312': { turns: 3, counts: { [TalentType.SKILL]: 3, [TalentType.ULT]: 1 } },
  // Jade
  '1314': { turns: 3, counts: { [TalentType.BA]: 2, [TalentType.SKILL]: 1, [TalentType.ULT]: 1, [TalentType.TALENT]: 4 } },
  // Boothill
  '1315': { turns: 3, counts: { [TalentType.BA]: 3, [TalentType.SKILL]: 1, [TalentType.ULT]: 1 } },
  // Rappa
  '1317': { turns: 4, counts: { [TalentType.BA]: 3, [TalentType.SKILL]: 1, [TalentType.ULT]: 1 } },
  // The Dahlia
  '1321': { turns: 4, counts: { [TalentType.BA]: 3, [TalentType.SKILL]: 1, [TalentType.ULT]: 1, [TalentType.TALENT]: 3 } },
  // The Herta
  '1401': { turns: 3, counts: { [TalentType.SKILL]: 3, [TalentType.ULT]: 1 } },
  // Aglaea
  '1402': { turns: 4, counts: { [TalentType.BA]: 4, [TalentType.ULT]: 1, [TalentType.SERVANT]: 6 } },
  // Tribbie
  '1403': { turns: 2, counts: { [TalentType.BA]: 1, [TalentType.SKILL]: 1, [TalentType.ULT]: 1, [TalentType.TALENT]: 3 } },
  // Mydei
  '1404': { turns: 2, counts: { [TalentType.SKILL]: 2, [TalentType.ULT]: 1 } },
  // Anaxa
  '1405': { turns: 2, counts: { [TalentType.SKILL]: 4, [TalentType.ULT]: 1 } },
  // Cipher
  '1406': { turns: 3, counts: { [TalentType.BA]: 1, [TalentType.SKILL]: 2, [TalentType.ULT]: 1, [TalentType.TALENT]: 3 } },
  // Castorice
  '1407': { turns: 2, counts: { [TalentType.SKILL]: 2, [TalentType.ULT]: 1, [TalentType.SERVANT]: 4, [TalentType.SERVANT_T]: 1 } },
  // Phainon
  '1408': { turns: 1, counts: { [TalentType.BA]: 4, [TalentType.SKILL]: 3, [TalentType.ULT]: 2 } },
  // Hyacine
  '1409': { turns: 3, counts: { [TalentType.SKILL]: 2, [TalentType.ULT]: 1, [TalentType.SERVANT]: 3 } },
  // Hysilens
  '1410': { turns: 3, counts: { [TalentType.BA]: 1, [TalentType.SKILL]: 2, [TalentType.ULT]: 1 } },
  // Evernight
  '1413': { turns: 2, counts: { [TalentType.SKILL]: 2, [TalentType.ULT]: 1, [TalentType.SERVANT]: 4 } },
  // Cyrene
  '1415': { turns: 2, counts: { [TalentType.BA]: 2, [TalentType.ULT]: 1, [TalentType.SERVANT]: 3 } },
  // Sparxie
  '1501': { turns: 3, counts: { [TalentType.BA]: 2, [TalentType.ULT]: 1, [TalentType.ELATION]: 2 } },
  // Yao Guang
  '1502': { turns: 6, counts: { [TalentType.BA]: 2, [TalentType.SKILL]: 1, [TalentType.ULT]: 1, [TalentType.ELATION]: 3 } },
  // Pearl
  '1503': { turns: 4, counts: { [TalentType.ULT]: 1 } },
  // Ashveil
  '1504': { turns: 1, counts: { [TalentType.SKILL]: 1, [TalentType.ULT]: 1, [TalentType.TALENT]: 4 } },
  // Evanescia
  '1505': { turns: 2, counts: { [TalentType.SKILL]: 2, [TalentType.ULT]: 3, [TalentType.ELATION]: 3 } },
  // Silver Wolf LV.999
  '1506': { turns: 11, counts: { [TalentType.BA]: 3, [TalentType.ULT]: 1, [TalentType.ELATION]: 2 } },
  // Mortenax Blade
  '1507': { turns: 1, counts: { [TalentType.SKILL]: 1, [TalentType.ULT]: 1, [TalentType.TALENT]: 2 } },
  // Rin Tohsaka
  '1508': { turns: 2, counts: { [TalentType.SKILL]: 2, [TalentType.ULT]: 1 } },
  // Gilgamesh
  '1509': { turns: 3, counts: { [TalentType.SKILL]: 3, [TalentType.ULT]: 1 } },
  // Himeko • Nova
  '1510': { turns: 1, counts: { [TalentType.SKILL]: 1, [TalentType.ULT]: 1 } },
  // Aeon ★ Aha
  '1511': { turns: 6, counts: { [TalentType.SKILL]: 3, [TalentType.ULT]: 1, [TalentType.ELATION]: 3 } },
  // Robin • Summeretto
  '1512': { turns: 2, counts: { [TalentType.BA]: 1, [TalentType.SKILL]: 1, [TalentType.ULT]: 1, [TalentType.SERVANT]: 4 } },
  // Aventurine • Waveflair
  '1513': { turns: 5, counts: { [TalentType.SKILL]: 2, [TalentType.ULT]: 1, [TalentType.ELATION]: 2 } },
  // Ellen
  '1514': { turns: 3, counts: { [TalentType.BA]: 2, [TalentType.SKILL]: 1, [TalentType.ULT]: 1, [TalentType.TALENT]: 3 } },
  // Astra Yao
  '1515': { turns: 3, counts: { [TalentType.BA]: 4, [TalentType.ULT]: 1 } },
  // Trailblazer (Destruction)
  '8001': { turns: 3, counts: { [TalentType.SKILL]: 3, [TalentType.ULT]: 1 } },
  // Trailblazer (Elation)
  '8009': { turns: 6, counts: { [TalentType.SKILL]: 3, [TalentType.ULT]: 1, [TalentType.ELATION]: 1 } },
}
