// DGT fitted planes from sargento-romal-poco/romal-study.json, see pass-97.md.
const measurements=[
  {
    "id": 5336,
    "profile": {
      "eaves": 32.1,
      "ridge": 35.27,
      "fullDepth": true,
      "measured": {
        "outline": [
          [
            -372.9,
            47.7
          ],
          [
            -374.7,
            40.4
          ],
          [
            -381.1,
            42.2
          ],
          [
            -380.7,
            43.6
          ],
          [
            -383.4,
            45.4
          ],
          [
            -381.6,
            50.4
          ]
        ],
        "roof": {
          "slopes": [
            [
              -0.4623546,
              0.1009455,
              32.408886
            ],
            [
              0.4516792,
              -0.1784356,
              37.791596
            ]
          ],
          "groups": [
            [
              0,
              1
            ]
          ],
          "panels": [
            {
              "kind": "skylight",
              "corner": [
                -378.874,
                43.146
              ],
              "across": [
                0.758,
                -0.19
              ],
              "up": [
                0.19,
                0.758
              ]
            },
            {
              "kind": "skylight",
              "corner": [
                -378.002,
                46.972
              ],
              "across": [
                0.74,
                -0.184
              ],
              "up": [
                0.184,
                0.74
              ]
            }
          ]
        },
        "adjoining": [
          {
            "edge": 4,
            "start": 0,
            "end": 5.314,
            "top": 30.8
          }
        ]
      }
    },
    "floors": 4
  },
  {
    "id": 7832,
    "profile": {
      "eaves": 29.42,
      "ridge": 30.77,
      "fullDepth": true,
      "measured": {
        "outline": [
          [
            -372.9,
            52.2
          ],
          [
            -372.9,
            47.7
          ],
          [
            -378.4,
            49.5
          ],
          [
            -377,
            53.6
          ]
        ],
        "roof": {
          "slopes": [
            [
              -0.4511335,
              0.0418678,
              29.110022
            ],
            [
              0.4907143,
              -0.1169515,
              32.142315
            ]
          ],
          "panels": [{"kind":"skylight","corner":[-377.32,51.77],"across":[0.18,0.62],"up":[0.67,-0.19]}],
          "groups": [
            [
              0,
              1
            ]
          ]
        },
        "adjoining": [
          {
            "edge": 2,
            "start": 0,
            "end": 4.332,
            "top": 28.7
          }
        ]
      }
    },
    "floors": 3
  }
];
export function romalFronts(plots) {
  for(const {id,profile,floors} of measurements) {
    const o=plots[id],ring=profile.measured.outline;
    if(!o || o.front || o.seen || o.cleared || o.ring.length!==ring.length ||
       !o.ring.every(([x,z])=>ring.some(([a,b])=>x===a&&z===b)))continue;
    plots[id]={...o,ring,edge:0,floors,front:{from:2026,profile,blindEdges:id===5336?[1,2,3,4,5]:[1,2,3]}};
  }
}

