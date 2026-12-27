// SPDX-License-Identifier: Apache-2.0
// Small original desk models. Units are metres, +z faces the visitor.
export function addProp(prop, box, disc) {
  if (prop === 'speaker') {
    for (const x of [-.36,.36]) {
      box(x,.34,0,.42,.68,.38,'dark');
      box(x,.34,.192,.37,.62,.022,'wood');
      for (const [y,r] of [[.235,.146],[.505,.069]]) {
        disc(x,y,.215,r,'dark');
        disc(x,y,.225,r*.7,'paper');
        disc(x,y,.238,r*.37,'dark');
      }
    }
  }
  if (prop === 'interface') {
    box(0,.109,0,1.03,.218,.51,'clay');
    box(0,.109,.258,.98,.178,.025,'dark');
    for (const x of [-.37,-.18]) {
      disc(x,.106,.28,.065,'paper');
      disc(x,.106,.293,.051,'dark');
    }
    for (let i=0;i<6;i++) box(-.034+i*.037,.112,.28,.021,.067,.012,i>3?'accent':'leaf');
    disc(.33,.11,.29,.089,'paper');
    disc(.33,.11,.31,.068,'wood');
    box(.33,.16,.325,.008,.032,.01,'paper');
    for (let i=0;i<5;i++) box(-.32+i*.16,.222,-.03,.09,.025,.14,'dark');
  }
  if (prop === 'printer') {
    box(0,.08,0,.88,.16,.69,'dark');
    box(0,.19,0,.71,.05,.57,'paper');
    for (const x of [-.38,.38]) box(x,.56,-.12,.07,.89,.08,'dark');
    box(0,1,-.12,.85,.084,.09,'dark');
    box(0,.68,-.06,.82,.05,.06,'wood');
    box(.07,.65,.03,.23,.19,.19,'accent');
    box(.07,.525,.03,.044,.09,.045,'dark');
    for (let i=0;i<8;i++) box(.07,.232+i*.032,.03,.31-i*.012,.03,.24,'clay');
    disc(-.25,1.15,-.07,.182,'clay');
    disc(-.25,1.15,-.05,.072,'dark');
    box(.23,.08,.35,.24,.083,.018,'accent');
  }
}
