import { BulletPoint, Collapsible } from '@src/presentation/components/collapsible'
import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import changelog from '@src/data/db/changelog.json'

export const IntroModal = observer(() => {
  return (
    <div className="w-[50vw] bg-primary-dark rounded-lg p-3 space-y-2">
      <p className="text-lg font-bold text-white">About</p>
      <Collapsible
        label="Changelogs"
        childRight={
          <div className="px-2 py-1 font-bold rounded-md bg-primary whitespace-nowrap">
            Updated {_.head(changelog).date}
          </div>
        }
      >
        <div className="space-y-3">
          {_.map(_.slice(changelog, 0, 7), (item) => (
            <div className="space-y-1" key={item.version}>
              <p className="ml-3 font-bold text-indigo-300">{item.date}</p>
              {_.map(item.desc, (desc) => (
                <BulletPoint key={desc}>
                  <span dangerouslySetInnerHTML={{ __html: desc }} />
                </BulletPoint>
              ))}
            </div>
          ))}
        </div>
      </Collapsible>
      <Collapsible label="Notes & Limitations">
        <BulletPoint>
          Damage is calculated against a single enemy, so AoE and Blast damage to other targets is not counted.
          Tribbie's E1 <b className="true">True DMG</b> is likewise based on that one enemy.
        </BulletPoint>
        <BulletPoint>
          The Damage Calculator shows one instance of damage. The Rotation page adds up actions in the order you list
          them, but does not work out turn order, action value, Energy or buff durations. Light Cones like{' '}
          <b>Multiplication</b> therefore look weaker than they are.
        </BulletPoint>
        <BulletPoint>
          Some buffs <u>snapshot</u> or depend on each other (e.g. Tingyun's Skill and Robin's Ultimate). Use{' '}
          <b>Buff Order</b> to set which one applies first.
        </BulletPoint>
        <BulletPoint>
          Stats and damage may be slightly off due to hidden decimals, but the difference should be negligible. Confirm
          or import SPD substats for an accurate decimal value.
        </BulletPoint>
        <BulletPoint>Mobile and vertical screens are not recommended, as most information is in tooltips.</BulletPoint>
      </Collapsible>
      <div className="p-3 space-y-1 text-sm transition-all duration-200 rounded-lg bg-primary-darker text-gray">
        <p className="text-sm font-bold text-white">
          Hi, <span className="text-desc">MourningDew</span> Here...
        </p>
        <div className="space-y-1 overflow-hidden transition-all duration-200">
          <BulletPoint>
            Welcome to my little calculator project! As the name suggests, this calculator allows you to calculate the
            damage of each character in your team.
          </BulletPoint>
          <BulletPoint>
            If you encounter bugs, or have questions or suggestions, do not hesitate to contact me via:
          </BulletPoint>
          <div className="pt-1 space-y-2">
            <div className="flex items-center gap-2 pl-4">
              <i className="w-5 fa-brands fa-discord" />
              <a>mourningdew</a>
            </div>
            <div className="flex items-center gap-2 pl-4">
              <i className="w-5 fa-brands fa-reddit-alien" />
              <a
                className="cursor-pointer focus:outline-none text-blue"
                href="https://www.reddit.com/user/ReklezWLTHR/"
                target="_blank"
              >
                u/ReklezWLTHR
              </a>
            </div>
          </div>
        </div>
      </div>
      <div className="p-3 space-y-1 text-sm transition-all duration-200 rounded-lg bg-primary-darker text-gray">
        <p className="text-sm font-bold text-white">Credits</p>
        <div className="space-y-1 overflow-hidden transition-all duration-200">
          <BulletPoint>
            <a
              className="cursor-pointer focus:outline-none text-desc"
              href="https://honkai-star-rail.fandom.com/wiki/Honkai:_Star_Rail_Wiki"
              target="_blank"
            >
              Honkai: Star Rail Wiki
            </a>{' '}
            - Formulas and Descriptions
          </BulletPoint>
          <BulletPoint>
            <a className="cursor-pointer focus:outline-none text-desc" href="https://enka.network" target="_blank">
              EnkaNetwork
            </a>{' '}
            - Stats Icons and Data Import API
          </BulletPoint>
          <BulletPoint>
            <a className="cursor-pointer focus:outline-none text-desc" href="https://wanderer.moe" target="_blank">
              Wanderer.moe
            </a>{' '}
            - Emotes
          </BulletPoint>
          <BulletPoint>
            <a className="cursor-pointer focus:outline-none text-desc" href="https://hsr.nanoka.cc/" target="_blank">
              nanoka.cc
            </a>{' '}
            &{' '}
            <a className="cursor-pointer focus:outline-none text-desc" href="https://sr.yatta.moe/en" target="_blank">
              Project Yatta
            </a>{' '}
            - Skill Icons
          </BulletPoint>
        </div>
      </div>
      <div className="p-3 space-y-1 text-sm rounded-lg bg-primary-darker text-gray">
        <p className="text-sm font-bold text-white">Disclaimer</p>
        <p>
          Unofficial fan-made tool. Not affiliated with or endorsed by HoYoverse or COGNOSPHERE. Honkai: Star Rail, its
          characters, images and game data belong to their respective owners. © All rights reserved by miHoYo.
        </p>
        <p>
          Other properties and any right, title, and interest thereof and therein (intellectual property rights
          included) not derived from Honkai: Star Rail belong to their respective owners.
        </p>
      </div>
    </div>
  )
})
