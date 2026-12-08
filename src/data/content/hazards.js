// Hazards: when, where, what to do. `months` are 1-12 when it applies.
export const hazards = [
  { id: 'river', title: 'Río Nora ford (stage 15, km 7.7)', stages: [15], months: [1,2,3,4,5,6,7,8,9,10,11,12],
    short: 'Do not cross after rain. Use the road bridge variant.',
    body: [
      'The ford is ten metres wide on a gravel bed. In normal summer flow the water is below the knee and slow.',
      'Do not cross if more than 20 mm of rain fell in the previous 24 hours anywhere in the upper valley, if the water is brown, or if it reaches the white band painted on the marker post on the near bank. The band is at knee height. Above it, the current can knock an adult over.',
      '"After heavy rain" on this river means for 24 to 48 hours after the rain stops. The river rises within two hours of a storm upstream, even if it is not raining where you are.',
      'The alternative adds 3.4 km and no climbing: at km 7.3 turn right on the road, cross the Nora road bridge, and turn left at the signpost 400 m after it to rejoin the trail at km 9.1. It is waymarked with yellow and white bars.',
    ] },
  { id: 'storm', title: 'Thunderstorms on the Cordal ridge (stages 9 to 11)', stages: [6,7,9,10,11], months: [5,6,7,8,9],
    short: 'Off the ridge by 13:00 on storm days. Take the Vega variant.',
    body: [
      'Afternoon storms build quickly over the high section from May to September. On the ridge you are the highest point for several kilometres and there is no shelter.',
      'If storms are forecast for the afternoon, leave the hut at first light and be off the crest by 13:00, or take the Vega variant on stage 10 from km 3.2. If you hear thunder on the ridge, leave the crest at once by the nearest safe slope, away from the summit and wire fences.',
    ] },
  { id: 'snow', title: 'Late snow on the high section (stages 9 to 12)', stages: [9,10,11,12], months: [11,12,1,2,3,4,5],
    short: 'Snow lies above 1,700 m until late May. Rotten and unstable in April and May.',
    body: [
      'From November to May the high section is a winter route. Snow patches on the north side of the ridge last until mid-June in most years.',
      'In April and May the snow is "rotten": soft and wet by late morning, with holes over rocks and streams. Walkers have broken legs falling through. Before June, do the high section only if you have an ice axe and crampons and know how to use them; otherwise take the bus from Rubiales to Viadangos.',
    ] },
  { id: 'dogs', title: 'Livestock guardian dogs', stages: [1,2,4,5,7,8,13,16], months: [5,6,7,8,9,10],
    short: 'Large dogs guard the herds. Walk round, slowly, poles down.',
    body: [
      'From May to October large mastiffs guard cattle and sheep on the open pasture. They are working, not pets, and they will bark and approach to check you.',
      'Stop, keep your poles low, and walk slowly round the herd in a wide arc. Do not run, stare or shout. They will usually stop following once you are past the animals.',
    ] },
  { id: 'scree', title: 'Canal de Ruayo scree (stage 12, km 4 to 7.5)', stages: [12], months: [1,2,3,4,5,6,7,8,9,10,11,12],
    short: 'Steep, loose scree for 300 m of descent.',
    body: ['Steep, loose scree for 300 m of descent. Keep close together so stones you dislodge do not gather speed above someone. In snow (before June) it is an avalanche path: do not use it.'] },
  { id: 'cliff', title: 'Unfenced cliff path (stage 20)', stages: [20], months: [1,2,3,4,5,6,7,8,9,10,11,12],
    short: 'Unfenced for 2 km. Stay on the path in wind.',
    body: ['Between km 23 and km 25 the path runs close to an unfenced edge. In strong wind from the south, use the lane inland (signed).'] },
];
