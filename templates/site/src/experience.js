// SPDX-License-Identifier: Apache-2.0
// Only public share URLs. Never forward a share token, tracking query or supplied HTML.
export function player(link) {
  if (typeof link !== 'string' || link.length > 500 || !/^https:\/\/(open\.spotify\.com|soundcloud\.com)\//.test(link) ||
      /[\s\\<>\x00-\x1f]/.test(link) || /[?&](secret_token|token)=/i.test(link)) throw Error('Spotify / SoundCloud · HTTPS');
  const base=link.split(/[?#]/)[0].replace(/\/$/,'');
  const track=base.match(/^https:\/\/open\.spotify\.com\/(?:intl-[a-z]{2}\/)?(track|album|playlist|episode|show)\/([a-zA-Z0-9]{22})$/);
  if(track) {
    const path=track[1]+'/'+track[2];
    return {name:'Spotify',url:'https://open.spotify.com/'+path,src:'https://open.spotify.com/embed/'+path};
  }
  if(/^https:\/\/soundcloud\.com\/[\w-]+\/(?:sets\/)?[\w-]+$/.test(base))
    return {name:'SoundCloud',url:base,src:'https://w.soundcloud.com/player/?auto_play=false&url='+encodeURIComponent(base)};
  throw Error('Use a public Spotify track, album, playlist, episode or show, or a SoundCloud track or set.');
}

export function controlsFor(value={}) {
  const {start='overview',speed='normal',jump=false,nearby=true}=value;
  if(!['overview','walk'].includes(start)||!['slow','normal','fast'].includes(speed)||
      typeof jump!=='boolean'||typeof nearby!=='boolean'||Array.isArray(value)||typeof value!=='object')
    throw Error('Invalid visitor controls');
  return {start,speed,jump,nearby};
}

export function actionFor(action='story'){
  if(!['story','chime','light','music'].includes(action))throw Error('Unknown object action');
  return action;
}
