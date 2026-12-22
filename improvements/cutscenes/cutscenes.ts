/*
       _                 ___      _                 _____ _              ___                _   
  /\ /(_)_ __   __ _    / __\___ | |__  _ __ __ _  /__   \ |__   ___    / _ \_ __ ___  __ _| |_ 
 / //_/ | '_ \ / _` |  / /  / _ \| '_ \| '__/ _` |   / /\/ '_ \ / _ \  / /_\/ '__/ _ \/ _` | __|
/ __ \| | | | | (_| | / /__| (_) | |_) | | | (_| |  / /  | | | |  __/ / /_\\| | |  __/ (_| | |_ 
\/  \/|_|_| |_|\__, | \____/\___/|_.__/|_|  \__,_|  \/   |_| |_|\___| \____/|_|  \___|\__,_|\__|
               |___/                                                                                
All code created by KingCobraTheGreat.
This code is open source, for free, at https://github.com/KingCobraTheGreat/cutscenes
Licensed with the MIT license.
You can view the full license at https://github.com/KingCobraTheGreat/cutscenes/blob/main/LICENSE
Copyright (c) 2026 KingCobraTheGreat
You cannot remove this copyright notice.
*/

import {setTimeout} from '@plugins/helpers'
import {PlayerId, CameraEasing} from '@bloxd'
type HexCode = `#${string}`
type CutsceneKeyframe = {
/**
    Amount of time to move from the last frame to this one.
*/
moveTime: number,
/**
    Final position of the camera.
*/
camPos: [number, number, number],
/**
    Block to face whilst moving the camera.
*/
facingBlock?: [number, number, number],
/**
    Final direction of the camera.
*/
camDir?: [number, number, number],
/**
    Easing to move the camera.
*/
easing?: CameraEasing,
/**
    Field of view for the camera.
*/
fov?: number
}
type CutsceneKeyframes = CutsceneKeyframe[]
type CutsceneTransition = {
/**
    Colour of the transition.
*/
colour?: HexCode,
/**
    Colour of the transition.
*/
color?: HexCode,
/**
    How long to hold the transition for.
*/
hold: number,
/**
    How long to transition in for.
*/
in: number,
/**
    How long to transition out for.
*/
out: number
}

/**
 * Create a cutscene for a player.
 * @param playerId - The player to show the cutscene for.
 * @param keyframes - The keyframe information for the cutscene.
 * @param transition - The transition information for the cutscene.
*/
const activeCutscenes = new Map<PlayerId, object>()

export function createCutscene(playerId: PlayerId, keyframes: CutsceneKeyframes, transition: CutsceneTransition) {
    let pId = playerId
    if (transition?.in < 200 || transition?.out < 200) throw new Error('transition in/out must be 200 or more')
    let keyframe = []
    let lastCount = 0
    for (let frame of keyframes) {
        if (frame.facingBlock && frame.camDir) throw new Error('keyframe cannot have a facing block and direction')
        keyframe.push({
            timeMs: lastCount + frame.moveTime,
            position: frame.camPos,
            lookAt: frame.facingBlock,
            lookDirection: frame.camDir,
            easing: frame.easing,
            fov: frame.fov
        })
        lastCount += frame.moveTime
    }
    const token = {}
    activeCutscenes.set(pId, token)
    setTimeout(()=>{
        if (activeCutscenes.get(pId) !== token) return
        activeCutscenes.delete(pId)
        api.setClientOption(pId, 'gameCamera', {
            mode: 'default',
            transition: {
                colour: transition?.colour || transition?.color || '#000000',
                holdMs: transition?.hold ?? 200,
                outMs: transition?.in || 200,
                inMs: transition?.out || 200
            }
        })
    }, lastCount + (transition?.in || 200) + (transition?.out || 200))
    api.setClientOption(pId, 'gameCamera', {
        mode: 'path',
        transition: {
            holdMs: transition?.hold ?? 200,
            outMs: transition?.in || 200,
            inMs: transition?.out || 200
        },
        hideHud: true,
        letterbox: true,
        keyframes: keyframe
    })
}
