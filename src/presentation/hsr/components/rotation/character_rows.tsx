/* What one character's kit adds to a rotation line, and how its rule reads behind the icon. */
import { LineResult } from '@src/core/engine/rotation/calculate'
import { TALLY_KEY } from '@src/core/engine/rotation/characters/hyacine'
import { SummonName } from '@src/domain/constant'
import { TextInput } from '@src/presentation/components/inputs/text_input'
import { Tooltip } from '@src/presentation/components/tooltip'
import _ from 'lodash'

// an E6 is a name rather than a number, and stays as the text around it
const colorNumbers = (text: string) =>
  _.map(text.split(/(\b\d+%?)/), (part, i) =>
    i % 2 ? (
      <span key={i} className="text-desc">
        {part}
      </span>
    ) : (
      part
    ),
  )

/** How a rule of one character's kit plays out in a rotation, kept behind an icon. */
const Rule = ({ title, children, colored }: { title: string; children: string; colored?: boolean }) => (
  <Tooltip
    title={title}
    body={<p className="font-normal w-72">{colored ? colorNumbers(children) : children}</p>}
    position="top"
    containerStyle="shrink-0"
  >
    <i className="text-xs fa-solid fa-circle-info" aria-label={`${title}: ${children}`} />
  </Tooltip>
)

const ODE_RULE =
  "Demiurge attacks with Minuet unless you pick an ally. A lone Chrysos Heir with a one-time Ode gets it unasked. A whole-battle Ode needs one line on that Heir, or its switch in Baseline. One-time Odes stay on until End buff. Dan Heng's and Hyacine's Odes come with any use."
const TALLY_RULE =
  "The tally starts at 0 and counts what Hyacine and Little Ica heal on these lines, overhealing included. Little Ica's Memosprite Skill deals damage from it, then clears 50% (12% at E6). Add a Memosprite Talent line for each heal of Little Ica's Talent. A tally you type replaces the running one from that line on. A memosprite is healed only while the lines have it on the field: Evey leaves after an enhanced Memosprite Skill, Netherwing after its Talent line."

const RECORDS: Record<string, { label: string; rule: string }> = {
  '1406': {
    label: 'Patron tally',
    rule: 'The tally starts at 0 and takes a share of the non-True DMG on these lines, raised by her SPD and Eidolons. The Ultimate deals True DMG from what it held as the line began, then clears it. The figure shown is the Average one. A tally you type replaces the running one from that line on.',
  },
  '1512': {
    label: 'E1 tally',
    rule: "The tally starts at 0 and takes all non-True DMG on these lines. The Songbirds' Memosprite Skill deals True DMG from what it held as the line began, then clears half. The figure shown is the Average one. A tally you type replaces the running one from that line on.",
  },
}

export const OdeRule = () => <Rule title="Demiurge's Odes">{ODE_RULE}</Rule>

export const CharacterRows = ({
  result,
  onCounter,
}: {
  result: LineResult
  onCounter: (key: string, value: number) => void
}) => {
  const tally = result?.tally
  return (
    <>
      {tally && (
        <div className="flex items-center gap-2 text-xs pl-16">
          {tally.own ? (
            <>
              <p className="text-gray">Healing tally</p>
              <TextInput
                type="number"
                value={String(Math.round(tally.before))}
                onChange={(value) => onCounter(TALLY_KEY, Math.max(Number(value) || 0, 0))}
                style="!w-24"
                small
              />
              <p className="truncate text-gray">
                {!!tally.healed && (
                  <>
                    heals <span className="text-desc">+{Math.round(tally.healed).toLocaleString()}</span>
                    {!!tally.sprites.length && (
                      <span title={_.map(tally.sprites, (cId) => SummonName[cId]).join(', ')}>
                        {' '}
                        with {tally.sprites.length} {tally.sprites.length === 1 ? 'memosprite' : 'memosprites'}
                      </span>
                    )}
                    {tally.boosted && ' and Ode to Sky'},{' '}
                  </>
                )}
                leaves <span className="text-white">{Math.round(tally.after).toLocaleString()}</span>
              </p>
            </>
          ) : (
            <p className="truncate text-gray">
              Adds <span className="text-desc">{Math.round(tally.healed).toLocaleString()}</span> to Little Ica&apos;s
              healing tally{tally.boosted && ' with Ode to Sky'}
            </p>
          )}
          <Rule title="Little Ica's healing tally" colored>
            {TALLY_RULE}
          </Rule>
        </div>
      )}
      {_.map(result?.records, (record) => (
        <div className="flex items-center gap-2 text-xs pl-16" key={record.cId}>
          <p className="text-gray">{RECORDS[record.cId].label}</p>
          <TextInput
            type="number"
            value={String(Math.round(record.before[2]))}
            onChange={(value) => onCounter(record.key, Math.max(Number(value) || 0, 0))}
            style="!w-24"
            small
          />
          <p className="truncate text-gray">
            leaves <span className="text-white">{Math.round(record.after[2]).toLocaleString()}</span>
          </p>
          <Rule title={RECORDS[record.cId].label} colored>
            {RECORDS[record.cId].rule}
          </Rule>
        </div>
      ))}
      {!!result?.sky && (
        <p className="text-xs truncate text-gray pl-16">
          Gives Hyacine <span className="text-white">{result.sky} stacks of Ode to Sky</span>
        </p>
      )}
    </>
  )
}
