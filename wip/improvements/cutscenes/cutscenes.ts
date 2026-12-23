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

// Call on player leave if this module owns the cutscene lifecycle. Timers are not cancelled.
export function forgetCutscene(playerId: PlayerId) {
    activeCutscenes.delete(playerId)
}

export function createCutscene(playerId: PlayerId, keyframes: CutsceneKeyframes, transition: CutsceneTransition) {
    const pId = playerId
    const inMs = transition?.in ?? 200
    const outMs = transition?.out ?? 200
    const holdMs = transition?.hold ?? 200
    const colour = transition?.colour || transition?.color || '#000000'
    if (!Number.isFinite(inMs) || inMs < 200 || !Number.isFinite(outMs) || outMs < 200 || !Number.isFinite(holdMs) || holdMs < 0) {
        throw new Error('invalid transition times')
    }
    if (!Array.isArray(keyframes) || keyframes.length === 0) throw new Error('at least one keyframe is required')
    const vector = (value: unknown): value is [number, number, number] =>
        Array.isArray(value) && value.length === 3 && value.every(Number.isFinite)
    let keyframe = []
    let lastCount = 0
    for (let frame of keyframes) {
        if (!frame || !Number.isFinite(frame.moveTime) || frame.moveTime < 0 || !vector(frame.camPos)) throw new Error('invalid keyframe')
        if (frame.facingBlock && frame.camDir) throw new Error('keyframe cannot have a facing block and direction')
        if ((frame.facingBlock && !vector(frame.facingBlock)) || (frame.camDir && !vector(frame.camDir))) throw new Error('invalid camera vector')
        if (frame.fov !== undefined && !Number.isFinite(frame.fov)) throw new Error('invalid field of view')
        lastCount += frame.moveTime
        if (!Number.isFinite(lastCount)) throw new Error('cutscene duration is too large')
        keyframe.push({
            timeMs: lastCount,
            position: [...frame.camPos],
            lookAt: frame.facingBlock && [...frame.facingBlock],
            lookDirection: frame.camDir && [...frame.camDir],
            easing: frame.easing,
            fov: frame.fov
        })
    }
    const delay = lastCount + inMs + outMs
    if (!Number.isFinite(delay)) throw new Error('cutscene duration is too large')
    const token = {}
    const previousToken = activeCutscenes.get(pId)
    activeCutscenes.set(pId, token)
    try {
      setTimeout(()=>{
        if (activeCutscenes.get(pId) !== token) return
        activeCutscenes.delete(pId)
        api.setClientOption(pId, 'gameCamera', {
            mode: 'default',
            transition: { colour, holdMs, outMs: inMs, inMs: outMs }
        })
      }, delay)
    } catch (error) {
      // A helper may throw before or after registering the callback; invalidate the new token.
      if (previousToken === undefined) activeCutscenes.delete(pId)
      else activeCutscenes.set(pId, previousToken)
      throw error
    }
    api.setClientOption(pId, 'gameCamera', {
        mode: 'path',
        transition: { holdMs, outMs: inMs, inMs: outMs },
        hideHud: true,
        letterbox: true,
        keyframes: keyframe
    })
}
