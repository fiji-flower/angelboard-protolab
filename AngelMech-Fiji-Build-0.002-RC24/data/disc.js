/* Each inspectable object has a world-space anchor, a reach and a camera aim.
   Destinations are local to the current room. The keepsake has no map pin. */
window.TuesdayDisc = (() => {
  const anchor=(id,name,x,z,y=1,reach=1.9)=>({id,name,x,z,y,reach});
  const rooms={
    quay:{name:"Coastal Alley",sub:"Waterfront",bounds:[-2.79,2.83,-13.75,9.95],start:[.18,7.55,0],spawn:{shop:[1.45,-3.95,0]},
      walls:[[-1.99,-1.31,1.65,2.36],[2.4,3.2,-5.78,-5.07],[2.55,3.2,1.65,2.35],[-2.99,-2.60,5.24,5.83]],
      objects:[anchor("rail","Read the tide rail",-2.75,7,.9,1.85),anchor("raccoon","Greet the raccoon",-1.65,2,.48,2),
        anchor("drain","Look beneath the grate",-2.05,-4.8,.14,1.7),anchor("door","Sticky Ghosts Arcade",2.83,-4,1.42,2.96),
        anchor("tide","Watch the evening tide",-.20,-12.75,.8,2.25)]},
    shop:{name:"Sticky Ghosts Arcade",sub:"Arcade floor",bounds:[-4.82,4.82,-4.75,4.87],start:[0,3.87,0],
      spawn:{upstairs:[-3.05,-3.37,Math.PI],merch:[3.02,-3.34,Math.PI]},
      walls:[[3.566,4.747,.603,1.856],[-4.46,-3.24,-2.04,-.88],[-4.45,-3.24,1.00,2.18],[.70,3.29,-2.32,-1.04],[1.10,1.70,-1.04,-.42],[2.24,2.83,-1.04,-.42],[-2.44,-1.29,-5.1,-4.55],[1.29,2.44,-5.1,-4.55]],
      objects:[anchor("ghost","Talk to the little ghost",2.46,-1.62,1.40,2.15),anchor("cup","Examine the second cup",1.26,-1.43,1.03,1.86),
        anchor("photo","Read the clipped photograph",-3.22,-1.31,1.59,1.95),anchor("cabinet","Listen to the memory cabinet",-3.76,-1.64,1.44,2.18),
        anchor("game","Play Tide Tuner",-3.67,1.63,1.50,2.1),anchor("stairs","Go upstairs",-3.40,-4.38,1.38,1.78),
        anchor("merchDoor","Browse the merch room",3.40,-4.37,1.32,1.80),anchor("exit","Return to the coastal alley",0,4.69,.72,1.25)]},
    upstairs:{name:"Listening Lounge",sub:"Sticky Ghosts Arcade · upstairs",bounds:[-3.81,3.81,-3.79,3.91],start:[0,2.94,0],spawn:{roof:[2.50,-2.65,Math.PI]},
      walls:[[-2.82,-.48,-2.55,-1.70],[-3.52,-2.66,-.76,1.16],[-2.05,-.85,-1.36,-.16]],
      objects:[anchor("radio","Listen to the deck",-1.45,-.76,.68),anchor("roofDoor","Step onto the rooftop",2.8,-3.51,1.1,1.83),
        anchor("downstairs","Down to the arcade",0,3.69,.65,1.24)]},
    roof:{name:"Ocean Rooftop",sub:"Sticky Ghosts Arcade · rooftop",bounds:[-3.83,3.83,-3.82,3.83],start:[.02,2.79,0],walls:[[-2.32,-.25,-3.10,-2.36],[-1.91,-1.20,-1.77,-1.22]],
      objects:[anchor("roofRaccoon","Visit the rooftop raccoon",-1.55,-1.50,.45),anchor("butterfly","Examine the enamel butterfly",2.33,-2.47,.17),
        anchor("view","Look out to sea",-2.85,.75,1.12,1.7),anchor("roofExit","Back to the listening lounge",0,3.45,.4,1.20)]},
    merch:{name:"Merch Room",sub:"Sticky Ghosts Arcade · display floor",bounds:[-3.53,3.53,-3.64,3.69],start:[0,2.85,0],walls:[[-2.23,-.99,-1.67,-.43],[.99,2.23,-1.67,-.43]],
      objects:[anchor("tape","Inspect the Halo-Tape Player",-1.61,-1.05,1.23,1.99),anchor("charm","Inspect the Moté Mini Charm",1.61,-1.05,1.25,1.99),
        anchor("merchExit","Return to the arcade floor",0,3.48,.65,1.20)]}
  };
  const things={
    rail:{entry:"tide",lines:[["Fiji","Three brass notches above last Tuesday. On the ocean side a transparent little animal has its eye pressed to the other scale."],["Fiji","I wonder what number it gets for me."]]},
    tide:{entry:"tide",lines:[["Coastal Alley","Beyond the railing, somebody shakes the rain out of a blanket. Three small lights shake themselves out of it, too."]]},
    raccoon:{entry:"raccoon",lines:[["Coastal Alley","The raccoon dries a glass disc on Fiji’s boot. It pushes the disc toward her and sits down on the receipt."],["Fiji","Fine. You keep the paperwork."]]},
    drain:{entry:"wing",lines:[["Fiji","There are the two enamel wings under the grate. At high tide their reflections just about touch."],["Coastal Alley","Something below knocks twice. The second knock comes from farther out to sea."]]},
    ghost:{entry:"gesture",lines:[["Sticky Ghosts Arcade","The little ghost turns a six-sided cup until its chipped face points away from the empty stool. Two taps on the rim."],["Fiji","Sugar?"],["Little ghost","Thank you."],["Sticky Ghosts Arcade","It thanks the stool first. Then it turns a faint violet and takes the sugar from Fiji."]]},
    photo:{entry:"photo",lines:[["Fiji","The thumbprint on this photograph is the one part that hasn’t faded. Somebody in a badly mended cuff is turning the chipped cup."],["Pencil on the back","I always forgot which side cut my lip. You never did."]]},
    cabinet:{entry:"cabinet",lines:[["Memory cabinet","Two taps. A breath catching on steam. The worn START button warms beneath Fiji’s thumb."],["Fiji","For a second I could feel a ridge in the handle. I’ve never held that cup."],["Sticky Ghosts Arcade","The speaker clicks off. Across the room, porcelain clicks once more."]]},
    cup:{lines:[["Sticky Ghosts Arcade","One cup stands upright and the second lies upside down. The wood beside them has been polished smooth by a sleeve."]]},
    radio:{entry:"radio",lines:[["Listening Lounge","The tape has a whole track of someone winding an instrument string. At the very end it holds the right note."],["Fiji","Lance would have made me listen to the whole side for that. Fair."]]},
    roofRaccoon:{entry:"roofRaccoon",lines:[["Ocean Rooftop","The raccoon has found a dry patch of bench. The pink ring on its tail goes blue when Fiji sits beside it."],["Fiji","I’m just here for the view. You can put your rates away."]]},
    butterfly:{entry:"butterfly",lines:[["Fiji","The left wing on this hatch matches the one beneath the street. There’s sea-salt inside the hinge."],["Ocean Rooftop","The Butterfly Gang emblem faces the water. Fiji takes a rubbing in the margin of her journal."]]},
    view:{entry:"view",lines:[["Ocean Rooftop","One moon lays a white road across the water. The smaller green one puts a kink in it. Fiji lets a whole song go by downstairs."]]}
  };
  const entries={
    quietAfter:["The Quiet After", "the keeper was holding ALL the teacups.\n\nhis exact words: \"riding out the storm with the good porcelain.\"\n\n“This whole city ran on love and things it wasn't supposed to have;”\n\nlove that for us. love that for this town.\n\nsecond visits are the ones that count. going back out."],
    ghostAcoustics:["Ghost Acoustics", "keeper's heard him for YEARS. through the wall. ghosts hear ghosts.\n\nso why could i hear him?\n\nnobody's EVER asked me why i can hear ghosts, actually. adding that to the pile."],
    arrival:["Tuesday again","Skipped the loose tile. The arcade’s warm-up chime is still half a note flat."],
    signal:["The warm-up signal","Caught the opening chime as I passed the awning."],
    threshold:["Sticky Ghosts Arcade","Made it in before the kettle boiled. Someone had already put out a second saucer."],
    tide:["Two tide scales","The rail reads differently from the water side."],raccoon:["An honest transaction","The raccoon offered a token and kept the receipt."],
    token:["Tideglass token","Warm on one edge. I can turn it in my hand and the rainbow stays inside."],
    wing:["Wings under the grate","The wings almost meet in the water. Something knocks beneath the pavement."],
    gesture:["Two taps","The ghost turned the chipped face away from the empty stool, then tapped twice."],
    photo:["The uncut lip","Someone once turned that same cup for a person who forgot where the chip was."],
    cabinet:["A borrowed sensation","A cabinet remembers steam, a ridge in a handle, the pause between two taps."],
    resonance:["The second cup","Three traces of the same small kindness. Whose Tuesday am I remembering?"],
    radio:["Side B","The last note is worth the winding."],roofRaccoon:["A dry patch","No receipt required to share the bench."],
    butterfly:["Butterfly Gang rubbing","Salt in the rooftop hinge. Where does the sound under the grate go?"],
    view:["Two moons in the water","I stayed up top for the length of one song."],game:["Tide Tuner","The cabinet kept my best streak."],
    merch:["Display floor","Two pieces turn up details on the reverse that are easy to miss under glass."],
    upstairs:["Listening lounge","There’s room to sit while a tape plays through."],roof:["Ocean rooftop","Warm bulbs above the railing, a bit of evening left."]
  };
  const items={
    keepsake:{name:"Counter photograph",kind:"Personal keepsake",detail:"Fiji and Lance at Coonglove & Glass. Lance held that pose through two songs. The raccoon held it through half a second."},
    tape:{name:"Halo-Tape Player",kind:"In-world object",cost:55,detail:"Opalescent violet housing, two visible reels and a set of star-capped headphones. Turn the player over for the wing pressed into its battery cover."},
    charm:{name:"Moté Mini Charm",kind:"In-world object · physical product concept",cost:18,detail:"A lavender pocket ghost with a raised halo, a short chain and a dangling star. The maker’s wings are stamped into the back."},
    token:{name:"Tideglass token",kind:"Found object",detail:"A free gift from the alley raccoon. The warm edge catches a different color each time Fiji turns it. Its purpose is still open."}
  };
  const readings={echo:"Some part of that person still reaches for the cup.",care:"The kindness survived because someone else can give it.",new:"The ghost is making a life of its own.",open:"I’d like to leave that open."};
  const ritual={turn:{label:"Turn the cup upright",text:"Fiji turns the cup over. The ghost pours exactly half. A bead of tea swells on the chip. It wipes it with a corner of itself, offended on behalf of her sleeve.",note:"I turned the cup upright. The ghost poured half for me."},
    wait:{label:"Leave it upside down",text:"Fiji rests her hands in her lap. The ghost curls up on the inverted cup. The chip makes a little window for its eye.",note:"I left the cup upside down. The ghost found a use for it."}};
  const archive=[
    ["Confirmed","Fiji & Lance","Fiji is the playable character for Build 0.001. She and Lance share an established relationship and a connection to Coonglove & Glass. The photograph in her pocket comes from there."],
    ["Confirmed","Two establishments","Coonglove & Glass is the shop in Fiji’s photograph. Sticky Ghosts Arcade has its own interior and identity. Its cabinets, lounge and rooftop host this visit."],
    ["Confirmed","The memory cabinet","A cabinet holds memories of someone who is gone. A little ghost has started to adopt that person’s mannerisms."],
    ["Build proposal","The second cup","The six-sided cup, the pencil note and the two taps stage the encounter for this disc. Fiji chooses what she makes of them."],
    ["Build proposal","An evening by the water","The alley layout, the raccoon’s token, Tide Tuner and the Butterfly Gang rubbing give Fiji things to spend a Tuesday doing. Display prices use fictional credits."],
    ["Open","Beyond this visit","The exact geographical relationship of the two establishments is open. The origin of the ghost, the identity in the photograph on the cabinet and the destination beneath the grate are unresolved."]
  ];
  return {rooms,things,entries,items,readings,ritual,archive};
})();
