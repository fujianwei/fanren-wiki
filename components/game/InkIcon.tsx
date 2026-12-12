const paths = {
  sound: "M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14",
  mute: "M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6",
  settings: "M3 7h9m4 0h5M3 17h4m4 0h10M16 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM11 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  mountain: "M1 19 9 5l5 9 3-5 6 10M5 19l5-8 5 8M16 4h2",
  book: "M12 6C9 4 5 4 2 5v14q5-2 10 0 5-2 10 0V5q-5-2-10 1v13M6 9l3 1m6 0 3-1",
  bag: "M8 8 6 3l6 1 6-1-2 5q11 13-4 13T8 8ZM7 8h10m-6 0-2 5m4-5 2 6",
  shop: "M3 9l2-5h14l2 5q0 5-4.5 2-2 3-4.5 0-2 3-4.5 0Q3 14 3 9Zm2 4v7h14v-7m-9 7v-5h4v5",
  sword: "M6 17 19 3l2 0-1 4L8 18M4 13l7 7m-4-3-4 4",
  compass: "M12 2v3m0 14v3M2 12h3m14 0h3M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-4-4-3 5-5 3 3-5z",
  scroll: "M5 3h13q4 0 3 5h-4m0 9V6q0-2 1-3M6 4v13m-4 0h12q0 4 3 4H5q-3 0-3-4Zm15 4q3 0 3-4M9 8h5m-5 4h4",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
  right: "M8 4l8 8-8 8",
  left: "M16 4l-8 8 8 8",
  close: "M5 5l14 14M19 5 5 19",
  home: "M2 12 12 3l10 9M5 10v10h5v-6h4v6h5V10",
  eye: "M1 12Q12-3 23 12 12 27 1 12Zm14 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
};
export type InkName = keyof typeof paths;
export default function InkIcon({name, size=22}:{name:InkName;size?:number}) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>;
}
