import {parseVideo} from "@/lib/video";
export default function VideoEmbed({url}:{url?:string|null}){const v=parseVideo(url);if(!v)return null;
if(v.kind==="iframe")return <div className="aspect-video"><iframe src={v.src} title="Lesson video" className="w-full h-full rounded-xl" sandbox="allow-scripts allow-same-origin allow-presentation" allow="fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/></div>;
if(v.kind==="file")return <video src={v.src} controls playsInline className="w-full rounded-xl"/>;
return <a href={v.src} target="_blank" rel="noopener noreferrer" className="text-teal underline text-sm">Open video</a>}
