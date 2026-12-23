import Spatium from "./engine/Spatium.js"

Spatium.canvas = document.getElementById("animation-canvas")

let modelParts = {
    LegRightMesh: {
        faces: Spatium.mesh.create.cuboid([-4, 0, -2], [0, 12, 2], { fill: "lime", width: 1 }),
        pivot: [-2, 12, 0]
    },
    LegLeftMesh: {
        faces: Spatium.mesh.create.cuboid([0, 0, -2], [4, 12, 2], { fill: "lime", width: 1 }),
        pivot: [2, 12, 0]
    },
    ArmRightMesh: {
        faces: Spatium.mesh.create.cuboid([-8, 12, -2], [-4, 24, 2], { fill: "blue", width: 1 }),
        pivot: [-4, 24, 0]
    },
    ArmLeftMesh: {
        faces: Spatium.mesh.create.cuboid([4, 12, -2], [8, 24, 2], { fill: "blue", width: 1 }),
        pivot: [4, 24, 0]
    },
    TorsoNode: {
        faces: Spatium.mesh.create.cuboid([-4, 12, -2], [4, 24, 2], { fill: "gold", width: 1 }),
        pivot: [0, 12, 0]
    },
    HeadMesh: {
        faces: Spatium.mesh.create.cuboid([-4, 24, -4], [4, 32, 4], { fill: "red", width: 1 }),
        pivot: [0, 24, 0]
    }
}

let mI = 15.5
let round = (value) => Number(value.toFixed(4))

Spatium.tick = () => {
    let torso = nodeData.TorsoNode
    let objects = []
    for (let nodeName of Object.keys(modelParts)) {
        let part = modelParts[nodeName]
        let node = nodeData[nodeName]

        let faces = Spatium.mesh.transform.rotate(part.faces, node.rotation.x * Math.PI / 180, node.rotation.y * Math.PI / 180, node.rotation.z * Math.PI / 180, ...part.pivot)
        faces = Spatium.mesh.transform.translate(faces, node.position.x * mI, node.position.y * mI, node.position.z * mI)
        if (nodeName === "HeadMesh" || nodeName === "ArmLeftMesh" || nodeName === "ArmRightMesh") {
            faces = Spatium.mesh.transform.rotate(faces, torso.rotation.x * Math.PI / 180, torso.rotation.y * Math.PI / 180, torso.rotation.z * Math.PI / 180, 0, 12, 0)

            faces = Spatium.mesh.transform.translate(faces, torso.position.x * mI, torso.position.y * mI, torso.position.z * mI)
        }
        objects.push(faces)
    }
    Spatium.objects = objects
}

Spatium.camZ = -50
Spatium.camY = 16
Spatium.camX = 35
Spatium.camRotYRad = Math.PI / 5

var nodeData = {
    HeadMesh: {
        position: { x: 0, y: 0, z: 0 },
        rotation: { x: 0, y: 0, z: 0 },
    },
    TorsoNode: {
        position: { x: 0, y: 0, z: 0 },
        rotation: { x: 0, y: 0, z: 0 },
    },
    ArmLeftMesh: {
        position: { x: 0, y: 0, z: 0 },
        rotation: { x: 0, y: 0, z: 0 },
    },
    ArmRightMesh: {
        position: { x: 0, y: 0, z: 0 },
        rotation: { x: 0, y: 0, z: 0 },
    },
    LegLeftMesh: {
        position: { x: 0, y: 0, z: 0 },
        rotation: { x: 0, y: 0, z: 0 },
    },
    LegRightMesh: {
        position: { x: 0, y: 0, z: 0 },
        rotation: { x: 0, y: 0, z: 0 },
    }
}

const defaultNodeData = structuredClone(nodeData)

// Validate all consumed fields before touching the current animation.
function isValidAnimationData(data) {
    if (!data || typeof data !== "object" || !Number.isFinite(data.animationLength) || data.animationLength < 0) return false
    if (data.speed !== undefined && (!Number.isFinite(data.speed) || data.speed <= 0)) return false
    if (data.lerp !== undefined && !["linear", "catmull-rom-spline"].includes(data.lerp)) return false
    if (data.loop !== undefined && typeof data.loop !== "boolean") return false
    if (data.name !== undefined && typeof data.name !== "string") return false
    if (data.keyframes !== undefined && !Array.isArray(data.keyframes)) return false
    return (data.keyframes || []).every(frame =>
        frame && Number.isFinite(frame.time) && frame.time >= 0 && frame.data &&
        typeof frame.data === "object" && !Array.isArray(frame.data) &&
        Object.keys(frame.data).length === Object.keys(defaultNodeData).length &&
        Object.keys(defaultNodeData).every(name => {
            if (!Object.prototype.hasOwnProperty.call(frame.data, name)) return false
            const node = frame.data[name]
            return node && ["position", "rotation"].every(kind =>
                node[kind] && ["x", "y", "z"].every(axis => Number.isFinite(node[kind][axis])))
        }))
}

// Do not depend on browser-created window properties for element IDs.
const [xRotation, yRotation, zRotation, xRotationNumber, yRotationNumber, zRotationNumber,
       xPosition, yPosition, zPosition, xPositionNumber, yPositionNumber, zPositionNumber] =
    ["xRotation", "yRotation", "zRotation", "xRotationNumber", "yRotationNumber", "zRotationNumber",
     "xPosition", "yPosition", "zPosition", "xPositionNumber", "yPositionNumber", "zPositionNumber"]
        .map(id => document.getElementById(id))

var loadNodeData = () => {
    xRotation.value = nodeData[selectedNode].rotation.x
    yRotation.value = nodeData[selectedNode].rotation.y
    zRotation.value = nodeData[selectedNode].rotation.z
    xRotationNumber.value = xRotation.value
    yRotationNumber.value = yRotation.value
    zRotationNumber.value = zRotation.value
    xPosition.value = nodeData[selectedNode].position.x
    yPosition.value = nodeData[selectedNode].position.y
    zPosition.value = nodeData[selectedNode].position.z
    xPositionNumber.value = xPosition.value
    yPositionNumber.value = yPosition.value
    zPositionNumber.value = zPosition.value
    //ok this is a little unoptimised but idrc
}

var updateSelectedKeyframe = () => {
    if (!selectedKeyframe) return
    selectedKeyframe.data = structuredClone(nodeData)
    updateKeyframeMarkers()
}

let selectedNode = "HeadMesh"

let buttons = document.querySelectorAll(".nodeButton")
let selectedNodeSpan = document.getElementById("selected-node")

loadNodeData()

buttons[0].classList.add("selected")
selectedNodeSpan.textContent = buttons[0].id

for (let button of buttons) {
    button.addEventListener("click", function () {
        buttons.forEach(btn => btn.classList.remove("selected"))
        button.classList.add("selected")
        selectedNode = button.id
        selectedNodeSpan.textContent = selectedNode
        loadNodeData()
    })
}

function genSegmentedCode() {
    let maxKeyframes = 8
    let sortedKeyframes = [...keyframes].sort((a, b) => a.time - b.time)
    if (sortedKeyframes.length <= maxKeyframes) {
        return null
    }
    let speed = Number(document.getElementById("animation-speed").value)
    let loop = document.getElementById("loop-mode").checked
    let lerp = document.getElementById("lerpmode-select").value
    let segments = []
    for (let i = 0; i < sortedKeyframes.length - 1; i += maxKeyframes - 1) {
        let segment = sortedKeyframes.slice(i, i + maxKeyframes)
        segments.push(segment)
    }
    let segmentCodes = []
    for (let i = 0; i < segments.length; i++) {
        let segment = segments[i]
        let startTime = segment[0].time
        let endTime = segment[segment.length - 1].time
        let duration = endTime - startTime
        let nodeAnimations = {}
        for (let nodeName of Object.keys(nodeData)) {
            let timeline = []
            let previousNode = null
            let hasChanged = false
            for (let keyframe of sortedKeyframes) {
                let node = keyframe.data[nodeName]
                if (!node) continue
                if (previousNode) {
                    let positionChanged = node.position.x !== previousNode.position.x || node.position.y !== previousNode.position.y || node.position.z !== previousNode.position.z
                    let rotationChanged = node.rotation.x !== previousNode.rotation.x || node.rotation.y !== previousNode.rotation.y || node.rotation.z !== previousNode.rotation.z
                    if (positionChanged || rotationChanged) {
                        hasChanged = true
                    }
                }
                previousNode = node
            }
            let firstNode = sortedKeyframes[0]?.data[nodeName]
            if (!firstNode) continue
            let firstIsDefault = firstNode.position.x === 0 && firstNode.position.y === 0 && firstNode.position.z === 0 && firstNode.rotation.x === 0 && firstNode.rotation.y === 0 && firstNode.rotation.z === 0
            if (!hasChanged && firstIsDefault) continue
            previousNode = null
            for (let keyframe of segment) {
                let node = keyframe.data[nodeName]
                if (!node) continue
                let positionChanged = !previousNode || node.position.x !== previousNode.position.x || node.position.y !== previousNode.position.y || node.position.z !== previousNode.position.z
                let rotationChanged = !previousNode || node.rotation.x !== previousNode.rotation.x || node.rotation.y !== previousNode.rotation.y || node.rotation.z !== previousNode.rotation.z
                if (positionChanged || rotationChanged) {
                    let point = {
                        timeFraction: duration === 0 ? 0 : Number(((keyframe.time - startTime) / duration).toFixed(6))
                    }
                    if (positionChanged) {
                        point.position = [round(node.position.x), round(node.position.y), round(-node.position.z)]
                    }
                    if (rotationChanged) {
                        point.rotation = [round(node.rotation.x * Math.PI / 180), round(node.rotation.y * Math.PI / 180), round(node.rotation.z * Math.PI / 180)]
                    }
                    timeline.push(point)
                }
                previousNode = node
            }
            for (let point of timeline) {
                if (point.position && lerp === "catmull-rom-spline") {
                    point.position = {
                        point: point.position,
                        lerpMode: lerp
                    }
                }
                if (point.rotation && lerp === "catmull-rom-spline") {
                    point.rotation = {
                        point: point.rotation,
                        lerpMode: lerp
                    }
                }
            }
            if (timeline.length > 0) {
                nodeAnimations[nodeName] = { timeline }
            }
        }
        let config = { animationDurationMs: Math.max(1, Math.round(duration * 1000)), loop: i === segments.length - 1 ? loop : false, nodeAnimations }
        segmentCodes.push({ startTime, duration, config })
    }

    let worldCode = `animationQueue = {}
animationQueueId = 0

function addAnimation(animation, delay = 0, speed = 1) {
    animationQueueId++
    animationQueue[animationQueueId] = {
        animation,
        delay,
        speed
    }
    return "" + animationQueueId
}

tick = () => {
    for (let q in animationQueue) {
        if (api.isNearInterrupt()) break

        let qData = animationQueue[q]

        if (qData.delay > 50) {
            qData.delay -= 50
        } else {
            try {
                qData.animation(qData.speed)
            } catch (error) {}
            delete animationQueue[q]
        }
    }
}`
    let first = segmentCodes[0]
    let firstCode = "let playerId = myId\n" + "api.animateEntity(playerId, " + JSON.stringify(first.config) + ", 0, " + speed + ")"
    let codeBlockCode = firstCode
    for (let i = 1; i < segmentCodes.length; i++) {
        let segment = segmentCodes[i]
        let delay = Math.round(segment.startTime * 1000 / speed)
        let configString = JSON.stringify(segment.config)
        codeBlockCode += "\n\naddAnimation((speed) => {" + "\n    api.animateEntity(playerId, " + configString + ", 0, speed)" + "\n}, " + delay + ", " + speed + ")"
    }
    return { worldCode, codeBlockCode }
}

function showSegmentedExportPopup(worldCode, codeBlockCode) {
    let overlay = document.createElement("div")
    overlay.style.position = "fixed"
    overlay.style.inset = "0"
    overlay.style.background = "rgba(0, 0, 0, 0.45)"
    overlay.style.display = "flex"
    overlay.style.alignItems = "center"
    overlay.style.justifyContent = "center"
    overlay.style.zIndex = "1000"
    let popup = document.createElement("div")
    popup.className = "popup"
    popup.style.width = "700px"
    popup.style.maxHeight = "90vh"
    popup.style.overflowY = "auto"
    popup.innerHTML =
        "<h2>Animation split into segments</h2>" +
        "<p>This animation has too many keyframes! It has been split into multiple segments.</p>" +
        "<h3>World Code</h3>" +
        "<p>Paste this in your World Code. (Press F8 to open)</p>" +
        "<textarea class=\"popup-code-text\" readonly></textarea>" +
        "<div class=\"popup-code-buttons\">" +
        "<button class=\"select-code\">Select All</button>" +
        "<button class=\"copy-code\">Copy Code</button>" +
        "</div>" +
        "<h3>Code Block</h3>" +
        "<p>Paste this in a Code Block.</p>" +
        "<textarea class=\"popup-code-text\" readonly></textarea>" +
        "<div class=\"popup-code-buttons\">" +
        "<button class=\"select-code\">Select All</button>" +
        "<button class=\"copy-code\">Copy Code</button>" +
        "</div>"
    let textareas = popup.querySelectorAll(".popup-code-text")
    let selectButtons = popup.querySelectorAll(".select-code")
    let copyButtons = popup.querySelectorAll(".copy-code")
    textareas[0].value = worldCode
    textareas[1].value = codeBlockCode
    selectButtons.forEach((button, index) => {
        button.onclick = () => {
            textareas[index].focus()
            textareas[index].select()
        }
    })
    copyButtons.forEach((button, index) => {
        button.onclick = async () => {
            try {
                await navigator.clipboard.writeText(textareas[index].value)
                button.textContent = "Copied!"
                setTimeout(() => {
                    button.textContent = "Copy Code"
                }, 1000)
            } catch (error) {
                textareas[index].focus()
                textareas[index].select()
            }
        }
    })
    overlay.appendChild(popup)
    overlay.addEventListener("click", event => {
        if (event.target === overlay) {
            overlay.remove()
        }
    })
    document.body.appendChild(overlay)
}

var showPopup = (success, title, reason, code = null, input = false, inputType = "code") => {
    let popup = document.getElementById(success ? "code-saved-popup" : "code-saving-error-popup")
    let popupContent = popup.querySelector(".popup")
    let oldCode = popupContent.querySelector(".popup-code")
    if (oldCode) oldCode.remove()
    if (code !== null) {
        let codeContainer = document.createElement("div")
        codeContainer.className = "popup-code"
        let codeText = document.createElement("textarea")
        codeText.className = "popup-code-text"
        codeText.value = code
        codeText.readOnly = !input
        codeContainer.appendChild(codeText)
        if (!input) {
            let selectButton = document.createElement("button")
            selectButton.textContent = "Select All"
            selectButton.onclick = () => {
                codeText.focus()
                codeText.select()
            }
            codeContainer.appendChild(selectButton)
        } else {
            let importButton = document.createElement("button")
            importButton.textContent = "Import"
            importButton.onclick = () => {
                if (inputType === "base64") {
                    importBase64(codeText.value)
                } else {
                    importAnimationCode(codeText.value)
                }
                popup.style.display = "none"
            }
            codeContainer.appendChild(importButton)
        }
        popupContent.appendChild(codeContainer)
    }
    if (success) {
        document.getElementById("success-popup-title").textContent = title
        document.getElementById("success-popup-reason").textContent = reason
        popup.style.display = "flex"
    } else {
        document.getElementById("error-popup-title").textContent = title
        document.getElementById("error-popup-reason").textContent = reason
        popup.style.display = "flex"
    }
}

document.querySelectorAll('input[type="range"]').forEach(slider => {
    let no = document.getElementById(slider.id + "Number")
    if (!no) return
    slider.addEventListener('input', function () {
        if (slider.id === "xRotation" || slider.id === "yRotation" || slider.id === "zRotation") {
            let value = Number(slider.value)
            let snapPoints = [0, 90, -90]
            for (let snap of snapPoints) {
                if (Math.abs(value - snap) <= 6) {
                    value = snap
                    slider.value = value
                    no.value = value
                    break
                }
            }
        }
        no.value = slider.value
        if (slider.id === "xRotation")
            nodeData[selectedNode].rotation.x = Number(slider.value)
        if (slider.id === "yRotation")
            nodeData[selectedNode].rotation.y = Number(slider.value)
        if (slider.id === "zRotation")
            nodeData[selectedNode].rotation.z = Number(slider.value)

        if (slider.id === "xPosition" || slider.id === "yPosition" || slider.id === "zPosition") {
            let value = Number(slider.value)
            let snapPoints = [0, 5, -5]
            for (let snap of snapPoints) {
                if (Math.abs(value - snap) <= 0.4) {
                    value = snap
                    slider.value = value
                    no.value = value
                    break
                }
            }
        }
        if (slider.id === "xPosition")
            nodeData[selectedNode].position.x = Number(slider.value)
        if (slider.id === "yPosition")
            nodeData[selectedNode].position.y = Number(slider.value)
        if (slider.id === "zPosition")
            nodeData[selectedNode].position.z = Number(slider.value)
        updateSelectedKeyframe()
    })
    no.addEventListener('input', function () {
        slider.value = no.value
        if (slider.id === "xRotation")
            nodeData[selectedNode].rotation.x = Number(slider.value)
        if (slider.id === "yRotation")
            nodeData[selectedNode].rotation.y = Number(slider.value)
        if (slider.id === "zRotation")
            nodeData[selectedNode].rotation.z = Number(slider.value)
        if (slider.id === "xPosition")
            nodeData[selectedNode].position.x = Number(slider.value)
        if (slider.id === "yPosition")
            nodeData[selectedNode].position.y = Number(slider.value)
        if (slider.id === "zPosition")
            nodeData[selectedNode].position.z = Number(slider.value)
        updateSelectedKeyframe()
    })
})

var isPlaying = false
let lastTime = 0

let timeline = document.getElementById("timeline")
let timelineElapsed = document.getElementById("timelineElapsed")
timeline.addEventListener("input", () => {
    let time = Number(timeline.value)
    timelineElapsed.value = time.toFixed(1)
    if (keyframes.length > 0) {
        updateModelAtTime(time)
    }
})

var keyframes = []
var selectedKeyframe = null

var updateModelAtTime = (time) => {
    if (keyframes.length === 0) return
    if (keyframes.length == 1) {
        nodeData = structuredClone(keyframes[0].data)
        loadNodeData()
        return
    }
    let previous = keyframes[0]
    let next = keyframes[keyframes.length - 1]
    for (let i = 0; i < keyframes.length - 1; i++) {
        if (time >= keyframes[i].time && time <= keyframes[i + 1].time) {
            previous = keyframes[i]
            next = keyframes[i + 1]
            break
        }
    }
    if (time <= previous.time) {
        nodeData = structuredClone(previous.data)
        loadNodeData()
        return
    }
    if (time >= next.time) {
        nodeData = structuredClone(next.data)
        loadNodeData()
        return
    }
    let range = next.time - previous.time
    let t = range === 0 ? 0 : (time - previous.time) / range
    let newData = structuredClone(previous.data)
    for (let nodeName in newData) {
        let a = previous.data[nodeName]
        let b = next.data[nodeName]
        if (!a || !b) continue
        newData[nodeName].position.x = a.position.x + (b.position.x - a.position.x) * t
        newData[nodeName].position.y = a.position.y + (b.position.y - a.position.y) * t
        newData[nodeName].position.z = a.position.z + (b.position.z - a.position.z) * t
        var angleLerp = (a, b, t) => {
            if (Math.abs(a - b) === 360) {
                b = a
            }
            let delta = (((b - a + 180) % 360) + 360) % 360 - 180
            return a + delta * t
        }
        newData[nodeName].rotation.x = angleLerp(a.rotation.x, b.rotation.x, t)
        newData[nodeName].rotation.y = angleLerp(a.rotation.y, b.rotation.y, t)
        newData[nodeName].rotation.z = angleLerp(a.rotation.z, b.rotation.z, t)
    }
    nodeData = newData
    loadNodeData()
}

var addKeyframe = () => {
    let time = Number(Number(timeline.value).toFixed(1))
    if (keyframes.some(keyframe => Math.abs(keyframe.time - time) < 0.0001)) {
        return
    }
    let keyframe = { time: time, data: structuredClone(nodeData) }
    keyframes.push(keyframe)
    keyframes.sort((a, b) => a.time - b.time)
    updateKeyframeMarkers()
}

var updateKeyframeMarkers = () => {
    let c = document.getElementById("keyframe-markers")
    c.innerHTML = ""
    let length = Number(document.getElementById("animation-length").value)
    for (let keyframe of keyframes.filter(keyframe => keyframe.time <= length)) {
        let marker = document.createElement("div")
        marker.className = "keyframe-marker"
        let percent = ((keyframe.time - Number(timeline.min)) / (Number(timeline.max) - Number(timeline.min))) * 100
        marker.style.left = percent + "%"
        marker.title = keyframe.time + "s"
        marker.onclick = event => {
            event.stopPropagation()
            selectedKeyframe = keyframe
            timeline.value = keyframe.time
            timelineElapsed.value = keyframe.time.toFixed(1)
            updateModelAtTime(keyframe.time)
            updateKeyframeMarkers()
            isPlaying = false
        }
        if (selectedKeyframe === keyframe) {
            marker.classList.add("selected")
        }
        c.appendChild(marker)
    }
}

document.getElementById("keyframe-bar").addEventListener("click", (event) => {
    if (event.target.classList.contains("keyframe-marker")) return
    selectedKeyframe = null
    updateKeyframeMarkers()
})
document.getElementById("add-keyframe").onclick = addKeyframe
document.getElementById("del-keyframe").onclick = () => {
    if (!selectedKeyframe) return
    keyframes = keyframes.filter(keyframe => keyframe !== selectedKeyframe)
    selectedKeyframe = null
    updateKeyframeMarkers()
}
document.getElementById("des-keyframe").onclick = () => {
    selectedKeyframe = null
    updateKeyframeMarkers()
}

var importBase64 = (base64) => {
    try {
        base64 = base64.trim()
        let json = decodeURIComponent(escape(atob(base64)))
        let data = JSON.parse(json)
        if (data.format !== "bloxdmation") {
            showPopup(false, "Invalid file type.", "Only valid .bloxdmation Base64 data is supported.")
            return
        }
        if (data.version !== currentVersion) {
            showPopup(false, "Outdated file version.", "This .bloxdmation file is outdated.")
            return
        }
        if (!isValidAnimationData(data)) throw new Error("Invalid animation data")
        const importedKeyframes = structuredClone(data.keyframes || [])
        keyframes = importedKeyframes
        selectedKeyframe = null
        document.getElementById("animation-length").value = data.animationLength
        timeline.max = data.animationLength
        document.getElementById("loop-mode").checked = data.loop
        document.getElementById("animation-name").value = data.name || "Untitled Animation"
        document.getElementById("animation-speed").value = data.speed ?? 1
        document.getElementById("lerpmode-select").value = data.lerp || "linear"
        if (keyframes.length > 0) {
            keyframes.sort((a, b) => a.time - b.time)
            nodeData = structuredClone(keyframes[0].data)
            timeline.value = keyframes[0].time
            timelineElapsed.value = keyframes[0].time.toFixed(1)
            loadNodeData()
        } else {
            nodeData = {
                HeadMesh: {
                    position: { x: 0, y: 0, z: 0 },
                    rotation: { x: 0, y: 0, z: 0 }
                },
                TorsoNode: {
                    position: { x: 0, y: 0, z: 0 },
                    rotation: { x: 0, y: 0, z: 0 }
                },
                ArmLeftMesh: {
                    position: { x: 0, y: 0, z: 0 },
                    rotation: { x: 0, y: 0, z: 0 }
                },
                ArmRightMesh: {
                    position: { x: 0, y: 0, z: 0 },
                    rotation: { x: 0, y: 0, z: 0 }
                },
                LegLeftMesh: {
                    position: { x: 0, y: 0, z: 0 },
                    rotation: { x: 0, y: 0, z: 0 }
                },
                LegRightMesh: {
                    position: { x: 0, y: 0, z: 0 },
                    rotation: { x: 0, y: 0, z: 0 }
                }
            }
            timeline.value = 0
            timelineElapsed.value = "0.0"
            loadNodeData()
        }
        updateKeyframeMarkers()
        setTimeout(() => {
            showPopup(
                true,
                "Base64 string imported.",
                "The Base64 animation has been imported successfully."
            )
        }, 0)
    } catch (error) {
        console.error(error)
        showPopup(false, "Could not import Base64 string.", "The Base64 data is either invalid or corrupted.")
    }
}

// Evaluate the supported arithmetic subset without compiling imported text as code.
function evaluateAnimationMath(expression) {
    let i = 0
    const skip = () => { while (/\s/.test(expression[i] || "") && i < expression.length) i++ }
    const take = token => { skip(); if (expression.startsWith(token, i)) { i += token.length; return true } return false }
    function atom() {
        skip()
        if (take("Math.PI")) return Math.PI
        const match = expression.slice(i).match(/^\d+(?:\.\d+)?/)
        if (!match) throw Error("Invalid arithmetic")
        i += match[0].length
        return Number(match[0])
    }
    function power() {
        const value = atom()
        return take("**") ? value ** unary() : value
    }
    function unary() {
        if (take("+")) return unary()
        if (take("-")) return -unary()
        return power()
    }
    function product() {
        let value = unary()
        while (true) {
            if (take("*")) value *= unary()
            else if (take("/")) value /= unary()
            else return value
        }
    }
    function sum() {
        let value = product()
        while (true) {
            if (take("+")) value += product()
            else if (take("-")) value -= product()
            else return value
        }
    }
    if (expression.length > 512) throw Error("Arithmetic expression too long")
    const value = sum()
    skip()
    if (i !== expression.length || !Number.isFinite(value)) throw Error("Invalid arithmetic")
    return value
}

function evalMathThing(code) {
    return code.replace(
        /(?<!["\w.])((?:[-+]?\s*)?(?:Math\.PI|\d+(?:\.\d+)?)\s*(?:(?:\*\*|[+\-*/])\s*(?:[-+]?\s*)?(?:Math\.PI|\d+(?:\.\d+)?))*)(?!["\w])/g,
        match => {
            try { return String(evaluateAnimationMath(match)) }
            catch { return match }
        }
    )
}

var importAnimationCode = (code) => {
    try {
        code = code.trim()
        let animations = []
        let animateRegex = /api\.animateEntity\s*\(\s*[^,]+,\s*/g
        let match
        while ((match = animateRegex.exec(code)) !== null) {
            let jsonStart = animateRegex.lastIndex
            let depth = 0
            let inString = false
            let escaped = false
            let jsonEnd = -1
            for (let i = jsonStart; i < code.length; i++) {
                let char = code[i]
                if (inString) {
                    if (escaped) {
                        escaped = false
                    } else if (char === "\\") {
                        escaped = true
                    } else if (char === '"') {
                        inString = false
                    }
                    continue
                }
                if (char === '"') {
                    inString = true
                    continue
                }
                if (char === "{") {
                    depth++
                } else if (char === "}") {
                    depth--
                    if (depth === 0) {
                        jsonEnd = i + 1
                        break
                    }
                }
            }
            if (jsonEnd === -1) {
                showPopup(false, "Invalid code.", "Could not read animation configuration.")
                return
            }
            let configString = code.slice(jsonStart, jsonEnd)
            configString = configString.replace(/([{,]\s*)([A-Za-z_$][\w$]*)(\s*:)/g, '$1"$2"$3').replace(/,\s*([}\]])/g, "$1").replace(/([:\[,]\s*)\+(\d+(?:\.\d+)?)/g, "$1$2")
            configString = evalMathThing(configString)
            let config = JSON.parse(configString)
            let afterConfig = code.slice(jsonEnd)
            let speedMatch = afterConfig.match(/^\s*,\s*0\s*,\s*([^)]+)\)/)
            let speed = speedMatch ? Number(speedMatch[1].trim()) : 1
            let delay = 0
            let beforeAnimation = code.slice(0, match.index)
            let addAnimationMatch = beforeAnimation.match(/addAnimation\s*\(\s*\(speed\)\s*=>\s*\{\s*$/)
            if (addAnimationMatch) {
                let addAnimationEnd = code.indexOf(")", jsonEnd)
                let remaining = code.slice(jsonEnd)
                let closingMatch = remaining.match(/^\s*,\s*0\s*,\s*[^)]+\)\s*\}\s*,\s*([0-9.+-]+)\s*,/)
                if (closingMatch) {
                    delay = Number(closingMatch[1])
                }
            }
            animations.push({ config, delay, speed })
        }
        if (animations.length === 0) {
            showPopup(false, "Invalid code.", "No api.animateEntity animation code was found.")
            return
        }
        let firstSpeed = animations[0].speed || 1
        document.getElementById("animation-speed").value = firstSpeed
        let absoluteAnimations = []
        let currentStart = 0
        for (let i = 0; i < animations.length; i++) {
            let animation = animations[i]
            let config = animation.config
            if (!config.animationDurationMs || !config.nodeAnimations) {
                showPopup(false, "Invalid code.", "The animation code is invalid.")
                return
            }
            if (i === 0) {
                currentStart = 0
            } else {
                currentStart = animation.delay / 1000 * firstSpeed - 0.001
            }
            let duration = config.animationDurationMs / 1000
            absoluteAnimations.push({
                config,
                startTime: currentStart,
                duration
            })
        }

        let animationLength = 0
        for (let animation of absoluteAnimations) {
            let endTime = animation.startTime + animation.duration
            animationLength = Math.max(animationLength, endTime)
        }
        animationLength = Number(animationLength.toFixed(4))
        document.getElementById("animation-length").value = animationLength
        timeline.max = animationLength
        let lastConfig = absoluteAnimations[absoluteAnimations.length - 1].config
        document.getElementById("loop-mode").checked = lastConfig.loop ?? false
        nodeData = {
            HeadMesh: {
                position: { x: 0, y: 0, z: 0 },
                rotation: { x: 0, y: 0, z: 0 }
            },
            TorsoNode: {
                position: { x: 0, y: 0, z: 0 },
                rotation: { x: 0, y: 0, z: 0 }
            },
            ArmLeftMesh: {
                position: { x: 0, y: 0, z: 0 },
                rotation: { x: 0, y: 0, z: 0 }
            },
            ArmRightMesh: {
                position: { x: 0, y: 0, z: 0 },
                rotation: { x: 0, y: 0, z: 0 }
            },
            LegLeftMesh: {
                position: { x: 0, y: 0, z: 0 },
                rotation: { x: 0, y: 0, z: 0 }
            },
            LegRightMesh: {
                position: { x: 0, y: 0, z: 0 },
                rotation: { x: 0, y: 0, z: 0 }
            }
        }
        keyframes = []
        let nodes = Object.keys(nodeData)
        let times = new Set([0])
        for (let animation of absoluteAnimations) {
            for (let nodeName of nodes) {
                let nodeAnimation = animation.config.nodeAnimations[nodeName]
                if (!nodeAnimation?.timeline) continue

                for (let point of nodeAnimation.timeline) {
                    let absoluteTime =
                        animation.startTime +
                        point.timeFraction * animation.duration

                    times.add(Number(absoluteTime.toFixed(6)))
                }
            }
        }

        let sortedTimes = [...times].sort((a, b) => a - b)
        for (let time of sortedTimes) {
            let data = {}
            for (let nodeName of nodes) {
                data[nodeName] = {
                    position: { x: 0, y: 0, z: 0 },
                    rotation: { x: 0, y: 0, z: 0 }
                }
                let currentPosition = { x: 0, y: 0, z: 0 }
                let currentRotation = { x: 0, y: 0, z: 0 }
                for (let animation of absoluteAnimations) {
                    let nodeAnimation = animation.config.nodeAnimations[nodeName]
                    if (!nodeAnimation?.timeline) continue
                    let localTime = time - animation.startTime
                    if (localTime < 0) continue
                    let localFraction = animation.duration === 0 ? 0 : localTime / animation.duration
                    for (let point of nodeAnimation.timeline) {
                        if (point.timeFraction > localFraction) break
                        if (point.position) {
                            let position = point.position.point || point.position
                            currentPosition = {
                                x: Number(position[0] ?? 0),
                                y: Number(position[1] ?? 0),
                                z: -Number(position[2] ?? 0)
                            }
                        }
                        if (point.rotation) {
                            let rotation = point.rotation.point || point.rotation
                            currentRotation = {
                                x: Number(rotation[0] ?? 0) * 180 / Math.PI,
                                y: Number(rotation[1] ?? 0) * 180 / Math.PI,
                                z: Number(rotation[2] ?? 0) * 180 / Math.PI
                            }
                        }
                    }
                }
                data[nodeName] = {
                    position: currentPosition,
                    rotation: currentRotation
                }
            }
            keyframes.push({
                time: Number(time.toFixed(4)),
                data
            })
        }
        selectedKeyframe = null
        selectedNode = "HeadMesh"
        buttons.forEach(btn => btn.classList.remove("selected"))
        buttons[0].classList.add("selected")
        document.getElementById("selected-node").textContent = "Head"
        keyframes.sort((a, b) => a.time - b.time)
        timeline.value = 0
        timelineElapsed.value = "0.0"
        if (keyframes.length > 0) {
            nodeData = structuredClone(keyframes[0].data)
            loadNodeData()
        }
        updateKeyframeMarkers()
        setTimeout(() => {
            showPopup(
                true,
                "Code imported.",
                "The code animation has been imported successfully."
            )
        }, 0)
    } catch (error) {
        console.error(error)
        showPopup(false, "Could not import code.", "Please try again.")
    }
}

var animate = (time) => {
    if (isPlaying) {
        if (!lastTime) lastTime = time
        let lf = (time - lastTime) / 1000
        lastTime = time
        let speed = Number(document.getElementById("animation-speed").value)
        timeline.value = Math.min(Number(timeline.value) + speed * lf, Number(timeline.max))
        timelineElapsed.value = Number(timeline.value).toFixed(1)
        if (keyframes.length > 0) {
            updateModelAtTime(Number(timeline.value))
        }
        if (Number(timeline.value) >= Number(timeline.max)) {
            if (document.getElementById("loop-mode").checked) {
                timeline.value = Number(timeline.min)
                timelineElapsed.value = Number(timeline.value).toFixed(1)
                if (keyframes.length > 0) {
                    updateModelAtTime(Number(timeline.value))
                }
            } else {
                isPlaying = false
            }
        }
    } else {
        lastTime = 0
    }
    requestAnimationFrame(animate)
}
requestAnimationFrame(animate)

document.getElementById("play-button").onclick = () => {
    isPlaying = true
}
document.getElementById("pause-button").onclick = () => {
    isPlaying = false
}
document.getElementById("restart-button").onclick = () => {
    timeline.value = timeline.min
    timelineElapsed.value = timeline.value
    isPlaying = false
}
document.getElementById("back-button").onclick = () => {
    timeline.value = Math.max(Number(timeline.value) - 2, Number(timeline.min))
    timelineElapsed.value = Number(timeline.value).toFixed(1)
}
document.getElementById("forward-button").onclick = () => {
    timeline.value = Math.min(Number(timeline.value) + 2, Number(timeline.max))
    timelineElapsed.value = Number(timeline.value).toFixed(1)
}

document.getElementById("export-button").onclick = async () => {
    let segmented = genSegmentedCode()
    if (segmented) {
        showSegmentedExportPopup(segmented.worldCode, segmented.codeBlockCode)
        return
    }


    //continue
    let animL = Number(document.getElementById("animation-length").value)
    let lerp = document.getElementById("lerpmode-select").value
    let loop = document.getElementById("loop-mode").checked
    let animSpd = Number(document.getElementById("animation-speed").value)
    let animConfig = {
        animationDurationMs: animL <= 0 ? 1 : Math.ceil(animL * 1000),
        loop: animL <= 0 ? true : loop,
        nodeAnimations: {}
    }
    if (keyframes.length === 0) {
        for (let nodeName in nodeData) {
            let node = nodeData[nodeName]
            let timeline = [{
                timeFraction: 0,
                position: [round(node.position.x), round(node.position.y), round(-node.position.z)],
                rotation: [round(node.rotation.x * Math.PI / 180), round(node.rotation.y * Math.PI / 180), round(node.rotation.z * Math.PI / 180)]
            }]
            console.log(node.rotation.x, node.rotation.y, node.rotation.z)
            let isDefault = node.position.x === 0 && node.position.y === 0 && node.position.z === 0 && node.rotation.x === 0 && node.rotation.y === 0 && node.rotation.z === 0
            if (!isDefault) {
                animConfig.nodeAnimations[nodeName] = { timeline }
            }
        }
    } else {
        let exportKeyframes = keyframes.filter(keyframe => keyframe.time <= animL)
        for (let nodeName in nodeData) {
            let timeline = []
            let previousNode = null
            let hasChanged = false
            for (let keyframe of exportKeyframes) {
                let node = keyframe.data[nodeName]
                if (!node) continue
                if (previousNode) {
                    let positionChanged = node.position.x !== previousNode.position.x || node.position.y !== previousNode.position.y || node.position.z !== previousNode.position.z
                    let rotationChanged = node.rotation.x !== previousNode.rotation.x || node.rotation.y !== previousNode.rotation.y || node.rotation.z !== previousNode.rotation.z
                    if (positionChanged || rotationChanged) {
                        hasChanged = true
                    }
                }
                previousNode = node
            }
            let firstNode = exportKeyframes[0]?.data[nodeName]
            if (!firstNode) continue
            let firstIsDefault = firstNode.position.x === 0 && firstNode.position.y === 0 && firstNode.position.z === 0 && firstNode.rotation.x === 0 && firstNode.rotation.y === 0 && firstNode.rotation.z === 0
            if (!hasChanged && firstIsDefault) continue
            previousNode = null
            for (let keyframe of exportKeyframes) {
                let node = keyframe.data[nodeName]
                if (!node) continue
                let positionChanged = !previousNode || node.position.x !== previousNode.position.x || node.position.y !== previousNode.position.y || node.position.z !== previousNode.position.z
                let rotationChanged = !previousNode || node.rotation.x !== previousNode.rotation.x || node.rotation.y !== previousNode.rotation.y || node.rotation.z !== previousNode.rotation.z
                if (positionChanged || rotationChanged) {
                    let point = {
                        timeFraction: animL === 0 ? 0 : Number((keyframe.time / animL).toFixed(6))
                    }
                    if (positionChanged) {
                        point.position = [round(node.position.x), round(node.position.y), round(-node.position.z)]
                    }
                    if (rotationChanged) {
                        point.rotation = [round(node.rotation.x * Math.PI / 180), round(node.rotation.y * Math.PI / 180), round(node.rotation.z * Math.PI / 180)]
                    }
                    timeline.push(point)
                }
                previousNode = node
            }
            for (let point of timeline) {
                if (point.position && lerp === "catmull-rom-spline") {
                    point.position = {
                        point: point.position,
                        lerpMode: lerp
                    }
                }
                if (point.rotation && lerp === "catmull-rom-spline") {
                    point.rotation = {
                        point: point.rotation,
                        lerpMode: lerp
                    }
                }
            }
            if (timeline.length > 0) {
                animConfig.nodeAnimations[nodeName] = { timeline }
            }
        }
    }
    let codeAboutToBeExported = "api.animateEntity(myId, " + JSON.stringify(animConfig) + ", 0, " + animSpd + ")"
    try {
        await navigator.clipboard.writeText(codeAboutToBeExported)
        showPopup(true, "Code saved to clipboard.", "Paste the code into a Code Block to view the animation! Code contents can also be copied below.", codeAboutToBeExported)
        //document.getElementById("code-saved-popup").style.display = "flex"
        //alert("Code saved to clipboard.\nPaste it in a Code Block to view the animation!")
    } catch (error) {
        showPopup(false, "Code could not be saved.", "Please try again.")
    }
}

function showResConf() {
    let overlay = document.createElement("div")
    overlay.className = "reset-confirm-overlay"
    overlay.style.position = "fixed"
    overlay.style.inset = "0"
    overlay.style.background = "rgba(0, 0, 0, 0.45)"
    overlay.style.display = "flex"
    overlay.style.alignItems = "center"
    overlay.style.justifyContent = "center"
    overlay.style.zIndex = "1001"

    let popup = document.createElement("div")
    popup.className = "popup bobub"
    popup.style.width = "500px"
    popup.innerHTML = "<h2>Reset animation?</h2>" + "<p>Are you sure you want to reset the animation? All changes will be lost.</p>" + "<div class=\"popup-buttons\">" + "<button class=\"cancel-reset\">Cancel</button>" + "<button class=\"confirm-reset\">Reset</button>" + "</div>"
    popup.querySelector(".cancel-reset").onclick = () => {
        overlay.remove()
    }
    popup.querySelector(".confirm-reset").onclick = () => {
        overlay.remove()
        nodeData = {
            HeadMesh: {
                position: { x: 0, y: 0, z: 0 },
                rotation: { x: 0, y: 0, z: 0 }
            },
            TorsoNode: {
                position: { x: 0, y: 0, z: 0 },
                rotation: { x: 0, y: 0, z: 0 }
            },
            ArmLeftMesh: {
                position: { x: 0, y: 0, z: 0 },
                rotation: { x: 0, y: 0, z: 0 }
            },
            ArmRightMesh: {
                position: { x: 0, y: 0, z: 0 },
                rotation: { x: 0, y: 0, z: 0 }
            },
            LegLeftMesh: {
                position: { x: 0, y: 0, z: 0 },
                rotation: { x: 0, y: 0, z: 0 }
            },
            LegRightMesh: {
                position: { x: 0, y: 0, z: 0 },
                rotation: { x: 0, y: 0, z: 0 }
            }
        }
        keyframes = []
        selectedKeyframe = null
        isPlaying = false
        lastTime = 0
        timeline.value = timeline.min
        timelineElapsed.value = Number(timeline.min).toFixed(1)
        document.getElementById("animation-length").value = 10
        timeline.max = 10
        document.getElementById("loop-mode").checked = false
        document.getElementById("lerpmode-select").value = "linear"
        buttons.forEach(btn => btn.classList.remove("selected"))
        buttons[0].classList.add("selected")
        selectedNode = buttons[0].id
        selectedNodeSpan.textContent = buttons[0].id
        loadNodeData()
        updateKeyframeMarkers()
        Spatium.camZ = -50
        Spatium.camY = 16
        Spatium.camX = 35
        Spatium.camRotYRad = Math.PI / 5
        document.getElementById("animation-name").value = ""
    }
    overlay.addEventListener("click", event => {
        if (event.target === overlay) {
            overlay.remove()
        }
    })
    overlay.appendChild(popup)
    document.body.appendChild(overlay)
}

document.getElementById("reset-button").onclick = () => {
    showResConf()
}

document.getElementById("animation-length").addEventListener("input", e => {
    let length = Number(e.target.value)
    timeline.max = length
    timeline.value = Math.min(Number(timeline.value), length)
    timelineElapsed.value = Number(timeline.value).toFixed(1)
    if (selectedKeyframe && selectedKeyframe.time > length) {
        selectedKeyframe = null
    }
    updateKeyframeMarkers()
    if (keyframes.length > 0) {
        updateModelAtTime(Number(timeline.value))
    }
})

document.getElementById("code-saved-popup").addEventListener("click", event => {
    if (event.target === event.currentTarget) {
        event.currentTarget.style.display = "none"
    }
})
document.getElementById("code-saving-error-popup").addEventListener("click", event => {
    if (event.target === event.currentTarget) {
        event.currentTarget.style.display = "none"
    }
})

let currentVersion = 3

document.getElementById("export-json-button").onclick = () => {
    let data = {
        format: "bloxdmation",
        version: currentVersion,
        animationLength: Number(document.getElementById("animation-length").value),
        loop: document.getElementById("loop-mode").checked,
        keyframes: keyframes,
        speed: Number(document.getElementById("animation-speed").value),
        name: document.getElementById("animation-name").value || "Untitled Animation",
        lerp: document.getElementById("lerpmode-select").value
    }
    let json = JSON.stringify(data)
    let base64 = btoa(unescape(encodeURIComponent(json)))
    let blob = new Blob([base64], { type: "text/plain" })
    let url = URL.createObjectURL(blob)
    let a = document.createElement("a")
    a.href = url
    a.download = (document.getElementById("animation-name").value || "Untitled Animation") + ".bloxdmation"
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    showPopup(true, "Animation file saved.", "Your .bloxdmation file (" + (document.getElementById("animation-name").value || "Untitled Animation") + ") has been successfully saved locally. File contents can be copied below.", base64)
}

document.getElementById("import-file").onchange = (event) => {
    let file = event.target.files[0]
    if (!file) return
    if (!file.name.toLowerCase().endsWith(".bloxdmation")) {
        showPopup(false, "Invalid file.", "Only .bloxdmation files are supported.")
        event.target.value = ""
        return
    }

    let reader = new FileReader()
    reader.onload = () => {
        try {
            let json = decodeURIComponent(escape(atob(reader.result.trim())))
            let data = JSON.parse(json)
            if (data.format !== "bloxdmation") {
                showPopup(false, "Invalid file type.", "Only .bloxdmation files are supported.")
                return
            }
            if (data.version !== currentVersion) {//replace this with currentVersion
                showPopup(false, "Outdated file version.", "This .bloxdmation file is outdated.")
                return
            }
            if (!isValidAnimationData(data)) throw new Error("Invalid animation data")
            const importedKeyframes = structuredClone(data.keyframes || [])
            keyframes = importedKeyframes
            selectedKeyframe = null
            document.getElementById("animation-length").value = data.animationLength
            timeline.max = data.animationLength
            document.getElementById("loop-mode").checked = data.loop
            document.getElementById("animation-name").value = data.name
            document.getElementById("animation-speed").value = data.speed
            document.getElementById("lerpmode-select").value = data.lerp
            if (keyframes.length > 0) {
                keyframes.sort((a, b) => a.time - b.time)
                nodeData = structuredClone(keyframes[0].data)
                timeline.value = keyframes[0].time
                timelineElapsed.value = keyframes[0].time.toFixed(1)
                loadNodeData()
            } else {
                nodeData = structuredClone(defaultNodeData)
                timeline.value = 0
                timelineElapsed.value = "0.0"
                loadNodeData()
            }
            updateKeyframeMarkers()
            showPopup(true, "File loaded.", "Your file has successfully been loaded into the animator!")
        } catch (error) {
            showPopup(false, "Could not load file.", "This file type is unsupported or its contents are corrupted.")
        }
    }
    reader.readAsText(file)
}
document.getElementById("import-json-button").onclick = () => {
    document.getElementById("import-file").click()
}

let input = document.getElementById('animation-name')
input.addEventListener('input', function () {
    console.log(1)
    this.value = this.value.replace(/[^a-zA-Z_0-9 ]/g, '')
})

window.addEventListener("beforeunload", event => {
    event.preventDefault()
    event.returnValue = ""
})

document.getElementById("import-code-button").onclick = () => {
    showPopup(true, "Import Animation Code", "Paste your api.animateEntity code below.", "", true)
}

document.getElementById("import-base64-button").onclick = () => {
    showPopup(true, "Import Base64", "Paste your Base64 data below.", "", true, "base64")
}
