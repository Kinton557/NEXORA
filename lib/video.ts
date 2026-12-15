export type Video={kind:"iframe";src:string}|{kind:"file";src:string}|{kind:"link";src:string}|null;
export function parseVideo(url?:string|null):Video{if(!url)return null;let u:URL;try{u=new URL(url)}catch{return null}if(u.protocol!=="https:")return null;const h=u.hostname.replace(/^www\./,"");
if(h==="youtube.com"||h==="m.youtube.com"){const id=u.pathname.startsWith("/embed/")?u.pathname.split("/")[2]:u.searchParams.get("v");if(id&&/^[\w-]{6,15}$/.test(id))return{kind:"iframe",src:`https://www.youtube-nocookie.com/embed/${id}`}}
if(h==="youtu.be"){const id=u.pathname.slice(1);if(/^[\w-]{6,15}$/.test(id))return{kind:"iframe",src:`https://www.youtube-nocookie.com/embed/${id}`}}
if(h==="vimeo.com"){const id=u.pathname.split("/").filter(Boolean)[0];if(id&&/^\d+$/.test(id))return{kind:"iframe",src:`https://player.vimeo.com/video/${id}`}}
if(/\.(mp4|webm)$/i.test(u.pathname))return{kind:"file",src:u.href};
return{kind:"link",src:u.href}}
