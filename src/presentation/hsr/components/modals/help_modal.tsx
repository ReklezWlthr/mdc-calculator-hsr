import { BulletPoint, Collapsible } from '@src/presentation/components/collapsible'
import { observer } from 'mobx-react-lite'

export const HelpModal = observer(() => {
  return (
    <div className="w-[50vw] bg-primary-dark rounded-lg p-3 space-y-2">
      <p className="text-lg font-bold text-white">Quick Guide</p>
      <Collapsible label="Mechanics Descriptions">
        <BulletPoint>
          <b>Hit Split</b> - When a character uses an attack that has multiple hits, each hit of the attack will deal a
          fixed percentage of the attack's total DMG to its target. Each hit has its own chance to score CRIT hit. Some
          combat effects are also affected by Hit Split. E.g. <b>DHIL</b>'s <b>Righteous Heart</b> and <b>Outroar</b>,{' '}
          <b>Swordplay</b> Light Cone, or Super Break DMG.
          <BulletPoint color="text-desc">
            Tooltips for DMG formula will also display DMG of each hit of the attack if it has Hit Split; otherwise,
            nothing will be shown. Some hits that have a DMG Bonus/CRIT DMG applied exclusively to that hit will also
            display it as <b>Hit Boost</b>.
          </BulletPoint>
        </BulletPoint>
        <BulletPoint>
          <b>Action Advance</b> - When a character's Action is <u>Advanced Forward</u>, their Action Value is reduced by
          a fixed percentage of their <b>Maximum</b> Action Value. 100% <u>Action Advancement</u> should not be confused
          with effects that cause a unit to immediately take action as the unit may still not take their turn if their
          action has been delayed beyond the <b>Maximum</b> value. The latter, however, forces the unit's Action Value
          to become 0, regardless of its current value.
        </BulletPoint>
        <BulletPoint>
          <b className="text-violet-300">Exo-Toughness</b> - An additional Toughness bar displayed after the target's
          real Toughness bar gets broken, and can be reduced by attacks of any Element. Weakness Break will be triggered
          again after the <b className="text-violet-300">Exo-Toughness</b> is depleted. Damage from this additional
          Weakness Break will consider the target's real Toughness strength.
        </BulletPoint>
        <BulletPoint>
          <b>Joint Attacks</b> - A type of attack where multiple units act consecutively in a specific order during a
          single action. Each attacker can trigger their own on-hit or on-attack effects (e.g. Robin's Additional DMG).
        </BulletPoint>
        <BulletPoint>
          <b className="text-aha">Aha Instant</b> - An action bar entity. At a set interval, causes units capable of
          using Elation Skills to each use their Elation Skill once. The <b className="text-aha">Aha Instant</b> lasts
          until the final Elation Skill finishes this time. When the <b className="text-aha">Aha Instant</b> ends,
          participating characters gain the <b className="text-blue">Certified Banger</b> state for the{' '}
          <b className="text-orange-400">Punchline</b> points taken into account.
        </BulletPoint>
        <BulletPoint>
          <b className="text-finality">Finality Chorus</b> - A global effect activated when the Finality Leader uses
          their Finality Skill after reaching full Finality Energy. During this period, <b>Finality Countdown</b>{' '}
          appears on the Action Order, and <b className="text-finality">Finality Chorus</b> ends when{' '}
          <b>Finality Countdown</b> takes action. When <b className="text-finality">Finality Chorus</b> begins, units
          possessing <b>Finality Overture</b> trigger its effect once.
        </BulletPoint>
      </Collapsible>
      <Collapsible label="Damage Types">
        <BulletPoint>
          <b>Normal DMG</b> - A default damage type. Can be affected by every type of DMG Boost.
        </BulletPoint>
        <BulletPoint>
          <b>Additional DMG</b> - A single instance of damage dealt at the end of the main attack. Not considered a hit
          nor an attack. Usually only benefits from All-Type and Elemental DMG Boost.
        </BulletPoint>
        <BulletPoint>
          <b>Frozen DMG</b> - A sub-type of Additional DMG dealt when a <b className="text-hsr-ice">Frozen</b> unit is
          unfrozen. Frozen DMG triggered by abilities can CRIT; those triggered by Weakness Break cannot.
        </BulletPoint>
        <BulletPoint>
          <b>Pure DMG</b> - A sub-type of Additional DMG dealt that is not affected by any of the attacker's buffs. As
          of now, the only source of Pure DMG is the Light Cone <b>Time Waits for No One</b>.
        </BulletPoint>
        <BulletPoint>
          <b>DoT</b> - Damage dealt by DoT debuffs at the start of a unit's turn or when detonated. Can be affected by
          DMG Boost but <i>cannot</i> CRIT. Break DoT does not benefit from DMG Boost.
        </BulletPoint>
        <BulletPoint>
          <b>Follow-Up DMG</b> - Damage dealt by <u>follow-up attacks</u> triggered by certain abilities or summons.{' '}
          <u>Counters</u> are also considered <u>follow-up attacks</u>.
        </BulletPoint>
        <BulletPoint>
          <b>Break DMG</b> - Damage dealt via breaking enemy Weakness or certain abilities. Scales with the attacker's
          Break Effect and the target's Max Toughness. Does not benefit from DMG Boost and <i>cannot</i> CRIT.
        </BulletPoint>
        <BulletPoint>
          <b>Super Break DMG</b> - A sub-type of Break DMG dealt by certain abilities while the target is Weakness
          Broken. Scales with the attacker's Break Effect and the attack's Toughness DMG instead. Affected by Hit Split.
        </BulletPoint>
        <BulletPoint>
          <b className="true">True DMG</b> - A Non-Type DMG which is not affected by any effects. Not considered a hit
          nor an attack. DoT triggered at the start of enemy's turns <i>cannot</i> trigger{' '}
          <b className="true">True DMG</b>. DoT Detonation can only proc <b className="true">True DMG</b> if the DoT
          applier holds the buff, not the detonator.
        </BulletPoint>
        <BulletPoint>
          <b className="elation">Elation DMG</b> - Damage dealt mainly by Elation Skills. Scales with the attacker's
          level, Elation, <b className="text-orange-400">Punchline(s)</b> and Merrymaking.{' '}
          <b className="elation">Elation DMG</b> is not affected by DMG Boost effects, nor considered a hit or an
          attack. Though, there are some exceptions.
        </BulletPoint>
        <BulletPoint>
          <b>Direct DMG</b> - An umbrella term for Normal DMG and Follow-Up DMG.
        </BulletPoint>
        <BulletPoint>
          <b className="text-indigo-300">Contra-Time DMG</b> - Direct Damage converted by Finality, basically a Direct
          DMG with a few unique modifiers stacked on top.
        </BulletPoint>
        <BulletPoint>
          <b className="text-violet-400">Contra-Break DMG</b> - Break Damage converted by Finality, also basically a
          Break DMG with a few unique modifiers stacked on top. Unlike Break DMG,{' '}
          <b className="text-violet-400">Contra-Break DMG</b> can CRIT. Also considered a{' '}
          <b className="text-indigo-300">Contra-Time DMG</b> and benefits from modifiers affecting it.
        </BulletPoint>
      </Collapsible>
      <Collapsible label="Team Setup">
        <p>This page contains 4 main sections:</p>
        <p>
          1. <b className="text-desc">Character</b>: allows you to select your character for the slot, as well as
          specifying their level, ascension, Eidolon, and talent levels.
        </p>
        <BulletPoint>
          To change your character, click the box below <span className="text-desc">Name</span>. This will bring up a
          modal for character selection. Inputs for character's level, ascension and Eidolon are right below, and will
          be disabled until a character is chosen.
        </BulletPoint>
        <BulletPoint>
          Once a character is chosen, you may additionally change their talent levels. Please note that this level does
          not include additional level gained through Eidolon.
        </BulletPoint>
        <BulletPoint>
          Character's stats are also displayed below. These values do not take any conditional effects into account. To
          view the character's final stats after conditionals, please head to the{' '}
          <b className="text-red">Damage Calculator</b> page.
        </BulletPoint>
        <BulletPoint>
          You can save builds for each character and assign one of them as your default build. Once set, every time you
          select the character, the app will automatically equip it with the weapon and artifacts from the default
          build.
        </BulletPoint>
        <p className="pt-1">
          2. <b className="text-desc">Light Cone</b>: allows you to select your character's Light Cone.
        </p>
        <BulletPoint>
          You can hover the <i className="fa-regular fa-question-circle indent-0" /> icon for the Light Cone's passive
          at the chosen refinement.
        </BulletPoint>
        <p className="pt-1">
          3. <b className="text-desc">Traces</b>: allows you to customize your character's ability levels, ascension
          passives and minor traces.
        </p>
        <BulletPoint>
          Ability levels and ascension passives are tied to your character's ascension level. Minor traces are not tied
          to anything, so only toggle those you want to take effect.
        </BulletPoint>
        <p className="pt-1">
          4. <b className="text-desc">Relics</b>: allows you to customize your character's relics.
        </p>
        <BulletPoint>
          Adding a new relic will create it in your <b className="text-red">Relic Inventory</b> while equipping a relic
          will instead allow you to choose any existing ones from there.
        </BulletPoint>
        <BulletPoint>
          Once equipped, hover over the relic card for options to edit, swap, unequip or delete the relic.
        </BulletPoint>
        <BulletPoint>
          The set bonuses from equipped relics are shown at the bottom. Hover their names to see what they do.
        </BulletPoint>
        <BulletPoint>
          You may save a set of relics as build using the button on the bottom right of the page. You can also
          fast-equip a saved build from there as well.
        </BulletPoint>
      </Collapsible>
      <Collapsible label="Damage Calculator">
        <p>You can see the damage each character deals here. Hover over each number for a formula breakdown.</p>
        <BulletPoint>
          Toggle the checkbox at the end of each damage row to include it in the Total row down below. Some are toggled
          on by default. Adjust as you see fit.
        </BulletPoint>
        <BulletPoint>
          The <span className="text-desc">Modifiers</span> tab on the right allows you to toggle the character's
          conditional effects that can take effect on them. Hover the name for the detail on the effect's source.
        </BulletPoint>
        <BulletPoint>
          The calculator calculates the stats for every character in the team at once. Effects that are dependent on a
          character's stats (e.g. Fu Xuan's skill or Robin's ultimate) will automatically use the calculated amount. You
          only have to toggle it.
        </BulletPoint>
        <BulletPoint>
          Character's stats displayed here are the final value that includes all the applicable buffs. For a breakdown
          of where these numbers come from, they can be accessed in the{' '}
          <span className="text-desc">Stats Breakdown</span> menu in the <span className="text-desc">Stats</span> tab.
        </BulletPoint>
        <BulletPoint>
          You can also quickly swap your Light Cone and relics in the <span className="text-desc">Loadout</span> tab.
          Changes made there will not be reflected on any other page.
        </BulletPoint>
        <BulletPoint>
          Target enemy's stats can be set in <span className="text-desc">Enemy Setting</span> menu. Next to it is the{' '}
          <span className="text-desc">Debuff</span> menu that displays all current debuffs the enemy target is
          sustaining.
        </BulletPoint>
        <BulletPoint>
          Characters on the Path of Remembrance also get a <span className="text-desc">Memosprite</span> tab for their
          memosprite's modifiers and stats.
        </BulletPoint>
        <BulletPoint>
          Missing a buff or debuff? You can add your own at the bottom of the{' '}
          <span className="text-desc">Modifiers</span> tab.
        </BulletPoint>
        <BulletPoint>
          Some characters have a <span className="text-desc">Novaflare</span> or{' '}
          <span className="text-desc">Affinitive Eidolon</span> switch at the top of the{' '}
          <span className="text-desc">Modifiers</span> tab.
        </BulletPoint>
        <p className="pt-1">
          <b className="text-desc">Team order matters</b>: some buffs are based on someone's stats, like the caster's
          ATK or Max HP, so the order of your team can change the result.
        </p>
        <BulletPoint>
          <b>Snapshot</b> buffs, like Tingyun's or Lynx's Skill, are worked out once. They only count what is already
          active at that moment.
        </BulletPoint>
        <BulletPoint>
          <b>Aura</b> buffs, like Robin's Ultimate or Fu Xuan's Skill, keep updating, so they also pick up buffs that
          come in later.
        </BulletPoint>
        <BulletPoint>
          The calculator doesn't know when you cast each skill. When two of these buffs are on equal footing, the
          character in the earlier slot goes first.
        </BulletPoint>
        <BulletPoint>
          A buff based on the caster's stats usually won't make another buff of that kind any bigger.
        </BulletPoint>
      </Collapsible>
      <Collapsible label="Compare">
        <p>Here you can see how one character's damage changes between different setups.</p>
        <BulletPoint>
          Your <span className="text-desc">Main</span> setup is the baseline. Every Sub setup needs to include the
          character you're comparing.
        </BulletPoint>
        <BulletPoint>
          Differences are shown against the Main setup. Damage that the Main setup doesn't have is marked{' '}
          <b className="text-desc">NEW</b>.
        </BulletPoint>
        <BulletPoint>All setups face the same enemy.</BulletPoint>
        <BulletPoint>Changes you make here stay on this page.</BulletPoint>
        <BulletPoint>
          Switching to another character ends the session and removes all Sub setups, so set up your Main first.
        </BulletPoint>
      </Collapsible>
      <Collapsible label="Account Data">
        <BulletPoint>
          Your account data is saved in <span className="text-desc">My Characters</span>,{' '}
          <span className="text-desc">My Builds</span> and <span className="text-desc">Relic Inventory</span>. You can
          check and modify them in each respective section.
        </BulletPoint>
        <BulletPoint>
          You can enter your data by hand, or import it from an <span className="text-desc">Exported JSON File</span>,{' '}
          <span className="text-desc">Scanner Data</span> or your <span className="text-desc">UID</span>.
        </BulletPoint>
        <BulletPoint>
          Changes made in <span className="text-desc">Team Setup</span> Page will not affect your account data.
        </BulletPoint>
        <BulletPoint>
          Your data on this app is <span className="text-red">temporary</span> and will be lost once you close or
          refresh the app. You may toggle on the{' '}
          <span className="text-desc">Automatically save my account data to the browser's local storage</span> option in
          the <span className="text-desc">Settings</span>.
        </BulletPoint>
      </Collapsible>
    </div>
  )
})
