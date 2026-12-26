import _ from 'lodash'
import { findCharacter } from '@src/core/utils/finder'
import BladeBase from './characters/Blade_B'
import JingliuBase from './characters/Jingliu_B'
import KafkaBase from './characters/Kafka_B'
import SilverWolfBase from './characters/SilverWolf_B'
import SparkleBase from './characters/Sparkle_B'
import BlackSwanBase from './characters/BlackSwan_B'
import WeltBase from './characters/Welt_B'
import FireflyBase from './characters/Firefly_B'
import SeeleBase from './characters/Seele_B'
import HuohuoBase from './characters/Huohuo_B'
import LingshaBase from './characters/Lingsha_B'
import BoothillBase from './characters/Boothill_B'
import LuochaBase from './characters/Luocha_B'
import RappaBase from './characters/Rappa_B'

const baseConditional = [
  { id: '1004', conditionals: WeltBase },
  { id: '1005', conditionals: KafkaBase },
  { id: '1006', conditionals: SilverWolfBase },
  { id: '1102', conditionals: SeeleBase },
  { id: '1203', conditionals: LuochaBase },
  { id: '1205', conditionals: BladeBase },
  { id: '1212', conditionals: JingliuBase },
  { id: '1217', conditionals: HuohuoBase },
  { id: '1222', conditionals: LingshaBase },
  { id: '1306', conditionals: SparkleBase },
  { id: '1315', conditionals: BoothillBase },
  { id: '1307', conditionals: BlackSwanBase },
  { id: '1310', conditionals: FireflyBase },
  { id: '1317', conditionals: RappaBase },
]

export const buffedList = _.map(baseConditional, (item) => item.id)

/** True when the pre-buff kit applies: the buff is toggled off, or it is beta content that is hidden. */
export const usesBaseKit = (cId: string, toggled: boolean, liveOnly: boolean) =>
  _.includes(buffedList, cId) && (!toggled || (liveOnly && !!findCharacter(cId)?.novaBeta))

export const exList = ['1204', '1213', '1308']

export default baseConditional
