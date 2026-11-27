import dynamic from "next/dynamic";

const PersistentGlassBallDynamic = dynamic(
  () =>
    import("./PersistentGlassBallClient").then((m) => ({
      default: m.PersistentGlassBall,
    })),
  { ssr: false }
);

export function PersistentGlassBall() {
  return <PersistentGlassBallDynamic />;
}
