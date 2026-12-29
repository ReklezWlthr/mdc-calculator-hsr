/* The settings that hold a tally, for the screen. */
import _ from 'lodash'
import { formKey } from '../settings'
import { CIPHER } from './cipher'
import { HYACINE, TALLY_KEY } from './hyacine'
import { ROBIN_SUMMER } from './robinSummer'

/** Who each tally's setting belongs to. It is offered on their lines only, and no new line or copy takes it. */
export const TALLY_OWNERS: Record<string, string> = {
  [TALLY_KEY]: HYACINE,
  recorded_dmg: CIPHER,
  robin_sp_c1: ROBIN_SUMMER,
}
export const TALLY_KEYS = _.flatMap(TALLY_OWNERS, (cId, key) => [formKey(cId, false, key), formKey(cId, true, key)])
