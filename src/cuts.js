export const cuts = [
 {id:1,title:'Blue hour',method:'Blender + Metal',change:'The first cut follows a diya from the river to seven standing priests. The clothes and faces share simple shapes, and the dusk light stays even as the camera moves closer.',grades:[0,1,1,0]},
 {id:2,title:'Firelight',method:'Blender + Metal',change:'The priests kneel and sweep seven-tiered lamps in staggered arcs. New faces, brass vessels and silk borders catch the firelight. The eyes stay fixed and the hair reads as a solid mass.',grades:[1,1,2,1]},
 {id:3,title:'Portrait',method:'Blender + Metal',change:'A closer lens reveals sculpted eyelids, individual strands of hair, a curled grip and two woven ends of the stole. The wrist still looks rigid and the neck meets the jaw abruptly.',grades:[2,1,2,2]},
 {id:4,title:'Wick light',method:'Cycles portrait',change:'Frames 406–517 move to Blender Cycles with skin textures, cloth folds, flickering wicks and reflections in the brass. The other six shots retain V3. The hands still close around the handle as a single unit.',grades:[2,1,2,2]},
 {id:5,title:'River mist',method:'Blender Cycles',change:'All seven shots now render in Cycles. Smoke rises through pools of light, ripples break the reflections and small eyelid movements soften the profile. The hands stay stiff as the lamp changes direction.',grades:[2,1,2,2]},
 {id:6,title:'Overhead',method:'Blender Cycles',change:'Three new views follow a standing priest. Both hands share a curved brass handle. The sleeves end above a continuous moving elbow. A side view looks between spectators. The river shots still show the earlier kneeling group.',grades:[2,2,2,2]},
 {id:7,title:'Along the ghats',method:'Blender Cycles',change:'The same standing performers now appear from the boats and from the bank. The canopy, distant lights, diya and reflections change in 538 frames. The three lamp views retain V6, including the repeated faces in the crowd.',grades:[2,2,2,2]},
 {id:8,title:'The hold',method:'Blender Cycles',change:'The camera follows the raised weight for 112 frames. The priest lowers his chin and blinks. A new thumb and curled fingers wrap each rail as the wrists turn. The light catches the bottom rim and the top wick. The audience still uses V7.',grades:[2,2,2,2]},
]
export const latest=cuts.length
export const valid=(q,fallback)=>cuts.some(c=>c.id===Number(q))?Number(q):fallback
