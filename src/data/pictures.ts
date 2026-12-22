// Words whose first noun sense has a picture in public/objects.
export const words = new Set(
  `
  apple bag ball bank basket battery bear bed beer bell belt bicycle bird
  boat bomb bone book bottle box brain bread bridge bulb bus button cake
  calendar camera cap car card cat chain chair chart cheese chicken
  chocolate church clock cloud coat coin computer cow cup desk dog door
  drawer dress drug drum ear egg elephant envelope eye factory farm file
  fire fish flag flower folder foot forest fork fruit game garden gift
  glass grass guitar hand hat heart horse hospital house ice island jacket
  key keyboard knife ladder lamp letter lock luggage magazine map meat
  medicine microphone milk mirror money moon mountain mouth newspaper nose
  office orange pan paper passport pen phone piano picture pig plane plate
  pocket potato prize radio rain rice ring road salt sandwich school
  screen seed sheep ship shirt shoe sign snow stamp star store suitcase
  sun table tea television ticket tie tomato tool tooth tower train tree
  truck umbrella vegetable wallet watch water wheel window wine
`
    .trim()
    .split(/\s+/),
);
export function picture(senseId: string) {
  const word = /^en:(\w+)#n1$/.exec(senseId)?.[1];
  if (word === "bike") return "/objects/bicycle.webp";
  return word && words.has(word) ? "/objects/" + word + ".webp" : undefined;
}
