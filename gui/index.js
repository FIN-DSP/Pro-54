//
//     ,ad888ba,                              88
//    d8"'    "8b
//   d8            88,dba,,adba,   ,aPP8A.A8  88     The Cmajor Toolkit
//   Y8,           88    88    88  88     88  88
//    Y8a.   .a8P  88    88    88  88,   ,88  88     (C)2024 Cmajor Software Ltd
//     '"Y888Y"'   88    88    88  '"8bbP"Y8  88     https://cmajor.dev
//                                           ,88
//                                        888P"
//
//  The Cmajor project is subject to commercial or open-source licensing.
//  You may use it under the terms of the GPLv3 (see www.gnu.org/licenses), or
//  visit https://cmajor.dev to learn about our commercial licence options.
//
//  CMAJOR IS PROVIDED "AS IS" WITHOUT ANY WARRANTY, AND ALL WARRANTIES, WHETHER
//  EXPRESSED OR IMPLIED, INCLUDING MERCHANTABILITY AND FITNESS FOR PURPOSE, ARE
//  DISCLAIMED.

import { THEMES } from "./themes.js"
import * as presets from "./presets/presetBank.js"

export default function createPatchView (patchConnection)
{
    defineKeyboardElement (patchConnection);

    return new (window.customElements.get ("pro54-patch-view")) (patchConnection);
}

function registerCustomElement (name, element)
{
    if (! window.customElements.get (name))
        window.customElements.define (name, element);
}

//==============================================================================
let Pro54Keyboard;

function defineKeyboardElement (patchConnection)
{
    if (! Pro54Keyboard)
    {
        Pro54Keyboard = class extends patchConnection.utilities.PianoKeyboard
        {
            constructor()
            {
                super ({ naturalNoteWidth: 18.58,
                        accidentalWidth: 11,
                        accidentalPercentageHeight: 62,
                        naturalNoteBorder: "none",
                        accidentalNoteBorder: "none",
                        pressedNoteColour: "#00000044" });
            }

            getNoteColour (note)    { return "none"; }
            getNoteLabel (note)     { return ""; }
        }

        registerCustomElement ("pro54-keyboard", Pro54Keyboard);
    }
}

//==============================================================================
class Pro54Button extends HTMLElement
{
    constructor (imageURL)
    {
        super();

        this.imageURL = imageURL;
        this.isOn = false;

        this.classList.add ("control");
        this.classList.add ("button");
    }

    connectedCallback()
    {
        this.addEventListener ('mousedown', this.buttonPress);
        this.addEventListener ('touchstart', this.buttonPress, {passive:false});
    }

    setPatchConnection (patchConnection)
    {
        this.innerHTML = `<div class="css-button"></div>`;
        this.image = this.children[0];
        this.patchConnection = patchConnection;
        this.patchConnection.requestParameterValue?.(this.id);
        this.updateImage();
    }

    setCurrentValue (newValue)
    {
        this.isOn = newValue > 0.5;
        this.updateImage();
    }

    updateImage()
    {
        if (this.image) this.image.classList.toggle ("on", this.isOn);
    }

    buttonPress (event)
    {
        this.patchConnection.sendParameterGestureStart (this.id);
        this.patchConnection.sendEventOrValue (this.id, this.isOn ? 0 : 1);
        this.patchConnection.sendParameterGestureEnd (this.id);
        event.preventDefault();
    }
}

//==============================================================================
class Pro54ImageStrip extends HTMLElement
{
    constructor (imageSettings)
    {
        super();
        this.imageSettings = imageSettings;
        this.classList.add ("control");
        this.currentValue = 0;
    }
    connectedCallback()
    {
        if (! this.body) {
            this.innerHTML = `<div class="css-knob"><div class="css-pointer"></div></div>`;
            this.body = this.children[0]; this.pointer = this.body.children[0];
            this.updateKnob();
        }
        const drag = e => {
            e.preventDefault();
            const min = parseFloat (this.getAttribute ("min-value") ?? 0);
            const max = parseFloat (this.getAttribute ("max-value") ?? 100);
            const startY = (e.touches ? e.touches[0].clientY : e.clientY);
            const startV = this.currentValue;
            this.onStartDrag?.();
            const move = ev => {
                const y = (ev.touches ? ev.touches[0].clientY : ev.clientY);
                let v = startV + (startY - y) / 150 * (max - min);
                v = Math.max (min, Math.min (max, v));
                this.setCurrentValue (v);
                this.onValueDragged?.(v);
            };
            const up = () => { window.removeEventListener ("mousemove", move); window.removeEventListener ("mouseup", up);
                               window.removeEventListener ("touchmove", move); window.removeEventListener ("touchend", up);
                               this.onEndDrag?.(); };
            window.addEventListener ("mousemove", move); window.addEventListener ("mouseup", up);
            window.addEventListener ("touchmove", move, {passive:false}); window.addEventListener ("touchend", up);
        };
        this.addEventListener ("mousedown", drag);
        this.addEventListener ("touchstart", drag, {passive:false});
    }
    setPatchConnection (patchConnection)
    {
        this.patchConnection = patchConnection;
        this.patchConnection.requestParameterValue?.(this.id);
    }
    setCurrentValue (v) { this.currentValue = v; this.updateKnob(); }
    updateKnob()
    {
        if (! this.pointer) return;
        const min = parseFloat (this.getAttribute ("min-value") ?? 0);
        const max = parseFloat (this.getAttribute ("max-value") ?? 100);
        const frac = max > min ? (this.currentValue - min) / (max - min) : 0;
        if (this.classList.contains ("wheel")) {
            this.body.style.transform = `translateY(${ (0.5 - frac) * 40 }px)`;
            this.pointer.style.transform = "none";
        } else {
            this.pointer.style.transform = `rotate(${ -135 + frac * 270 }deg)`;
        }
        this.title = this.getAttribute ("label") || this.id;
    }
    onStartDrag()               { this.patchConnection?.sendParameterGestureStart?.(this.id); }
    onEndDrag()                 { this.patchConnection?.sendParameterGestureEnd?.(this.id); }
    onValueDragged (newValue)   { this.patchConnection?.sendEventOrValue?.(this.id, newValue); }
}

//==============================================================================
class Pro54BlackKnob extends Pro54ImageStrip
{
    constructor()
    {
        super ({ 
                 numImagesPerStrip : 128,
                 imageHeightPixels : 25,
                 sensitivity : 100 });

        this.classList.add ("knob");
    }
}

class Pro54MetalKnob extends Pro54ImageStrip
{
    constructor()
    {
        super ({ 
                 numImagesPerStrip : 128,
                 imageHeightPixels : 25,
                 sensitivity : 100 });

        this.classList.add ("knob");
    }
}

class Pro54WheelElement extends Pro54ImageStrip
{
    constructor()
    {
        super ({ 
                 numImagesPerStrip : 64,
                 imageHeightPixels : 71,
                 sensitivity : 100 });

        this.classList.add ("wheel");
    }

    handleExternalMIDI (message)
    {
        function isPitchBend (message) { return ((message >> 16) & 0xf0) == 0xe0; }
        function isController (message) { return ((message >> 16) & 0xf0) == 0xb0 && ((message >> 8) & 0xff) == 1; }

        if (this.id == "PitchBend")
        {
            if (isPitchBend (message))
                this.setCurrentValue ((message & 0xff) / 1.28);
        }
        else if (this.id == "ModWheel")
        {
            if (isController (message))
                this.setCurrentValue ((message & 0xff) / 1.28);
        }
    }

    onEndDrag()
    {
        if (this.id == "PitchBend")
        {
            // Reset the PB to 0.5 when drag ends
            this.onValueDragged (50);
        }

        super.onEndDrag();
    }
}

class Pro54FilterElement extends Pro54ImageStrip
{
    constructor()
    {
        super ({ 
                 numImagesPerStrip : 3,
                 imageHeightPixels : 28,
                 sensitivity : 100 });
    }

    onStartDrag()
    {
        if (this.currentValue < 0.3)
            this.setCurrentValue (0.5);
        else if (this.currentValue > 0.6)
            this.setCurrentValue (0);
        else
            this.setCurrentValue (1.0);

        this.patchConnection.sendParameterGestureStart (this.id);
        this.patchConnection.sendEventOrValue (this.id, this.currentValue);
        this.patchConnection.sendParameterGestureEnd (this.id);
        this.BPFElement.setCurrentValue (this.currentValue);
    }

    onEndDrag() {}
    onValueDragged (newValue) {}

    setBPFElement (element)
    {
        this.BPFElement = element;
    }
}

class Pro54VoicesElement extends Pro54ImageStrip
{
    constructor()
    {
        super ({ 
                 numImagesPerStrip : 32,
                 imageHeightPixels : 14,
                 sensitivity : 100 });

        this.classList.add ("voices");
    }
}

//==============================================================================
class Pro54BlackButton extends Pro54Button
{
    constructor()
    {
        super ("");
    }
}

class Pro54GreyButton extends Pro54Button
{
    constructor()
    {
        super ("");
    }
}

class Pro54OrangeButton extends Pro54Button
{
    constructor()
    {
        super ("");
    }
}

class Pro54BPF extends Pro54Button
{
    constructor()
    {
        super ("");
    }

    setCurrentValue (newValue)
    {
        this.isOn = newValue > 0.1;
        this.updateImage();
    }

    buttonPress (event)
    {
        return;
    }
}

class Pro54MIDIActivityLight extends Pro54Button
{
    constructor()
    {
        super ("");
        this.classList.add ("midiBlink");
    }

    handleExternalMIDI (message)
    {
        this.setCurrentValue (1);

        if (this.timeout)
            clearTimeout (this.timeout);

        this.timeout = setTimeout (() => this.setCurrentValue (0), 200);
    }
}

//==============================================================================
// Manage the program bank controls and update parameters when programs are selected

class Pro54ProgramName  extends HTMLElement
{
    constructor()
    {
        super();
        this.classList.add ("patchName");
        this.innerHTML = `<input class="patchNameText" type="value" placeholder="" style="position: absolute;" required maxlength="18"/>`
    }

    connectedCallback()
    {
        this.addEventListener ('change', this.inputValue);
    }

    setValue (name)
    {
        this.children[0].placeholder = name;
    }

    inputValue (e)
    {
    }
}

class Pro54ProgramDigitElement extends Pro54ImageStrip
{
    constructor()
    {
        super ({ 
                 numImagesPerStrip : 8,
                 imageHeightPixels : 14,
                 sensitivity : 100 });

        this.classList.add ("programDigit");
    }
}

//==============================================================================
class Pro54ProgramBank extends HTMLElement
{
    constructor()
    {
        super();
        this.classList.add ("programBank");
    }

    setPatchConnection (patchConnection)
    {
        this.patchConnection = patchConnection;

        this.innerHTML = `
<pro54-orange-button id="ProgrammerRecord" min-value="0" max-value="1" label=""></pro54-orange-button>
<pro54-grey-button id="ProgrammerFile" min-value="0" max-value="1" label=""></pro54-grey-button>
<pro54-grey-button id="ProgrammerBank" min-value="0" max-value="1" label=""></pro54-grey-button>

<pro54-program-digit id="Digit100" min-value="1" max-value="8" label="Digit100"></pro54-program-digit>
<pro54-program-digit id="Digit10" min-value="1" max-value="8" label="Digit10"></pro54-program-digit>
<pro54-program-digit id="Digit1" min-value="1" max-value="8" label="Digit1"></pro54-program-digit>

<pro54-grey-button id="ProgramButton1" min-value="0" max-value="1" label=""></pro54-grey-button>
<pro54-grey-button id="ProgramButton2" min-value="0" max-value="1" label=""></pro54-grey-button>
<pro54-grey-button id="ProgramButton3" min-value="0" max-value="1" label=""></pro54-grey-button>
<pro54-grey-button id="ProgramButton4" min-value="0" max-value="1" label=""></pro54-grey-button>
<pro54-grey-button id="ProgramButton5" min-value="0" max-value="1" label=""></pro54-grey-button>
<pro54-grey-button id="ProgramButton6" min-value="0" max-value="1" label=""></pro54-grey-button>
<pro54-grey-button id="ProgramButton7" min-value="0" max-value="1" label=""></pro54-grey-button>
<pro54-grey-button id="ProgramButton8" min-value="0" max-value="1" label=""></pro54-grey-button>

<pro54-program-name id="PatchName"></pro54-program-name>

<select id="program-selector"></select>
`;

        for (let child of this.children)
            child.setPatchConnection?.(this.patchConnection);

        this.digit1        = this.querySelector ("#Digit1");
        this.digit10       = this.querySelector ("#Digit10");
        this.digit100      = this.querySelector ("#Digit100");
        this.button1       = this.querySelector ("#ProgramButton1");
        this.button2       = this.querySelector ("#ProgramButton2");
        this.button3       = this.querySelector ("#ProgramButton3");
        this.button4       = this.querySelector ("#ProgramButton4");
        this.button5       = this.querySelector ("#ProgramButton5");
        this.button6       = this.querySelector ("#ProgramButton6");
        this.button7       = this.querySelector ("#ProgramButton7");
        this.button8       = this.querySelector ("#ProgramButton8");
        this.recordButton  = this.querySelector ("#ProgrammerRecord");
        this.fileButton    = this.querySelector ("#ProgrammerFile");
        this.bankButton    = this.querySelector ("#ProgrammerBank");
        this.patchName     = this.querySelector ("#PatchName");
        this.patchSelect   = this.querySelector ("#program-selector");

        this.lastKnownProgramID = 0;
        this.fileButtonValue = 0;
        this.bankButtonValue = 0;
        this.recordButtonValue = 0;

        this.patchName.inputValue = e => {
            let newName = e.target.value;
            e.target.value = null;
            patchConnection.sendStoredStateValue ("setPatchName", newName);
            this.patchName.setValue (newName);
            this.patchSelect[presets.getIndexOfID (this.lastKnownProgramID)].text = this.lastKnownProgramID + " : " + newName;
        };

        this.recordButton.buttonPress = e => {
            this.recordButtonValue = (this.recordButtonValue == 0) ? 1 : 0;
            this.patchSelect.hidden = (this.recordButtonValue == 1);

            patchConnection.sendStoredStateValue ("recordEnabled", this.recordButtonValue);
            this.updateValues();
            e.preventDefault();
        };

        this.fileButton.buttonPress = e => {
            this.bankButtonValue = 0;
            this.fileButtonValue = (this.fileButtonValue == 0) ? 1 : 0;
            this.updateValues();
            e.preventDefault();
        };

        this.bankButton.buttonPress = e => {
            this.bankButtonValue = (this.bankButtonValue == 0) ? 1 : 0;
            this.fileButtonValue = 0;
            this.updateValues();
            e.preventDefault();
        };

        this.patchSelect.onchange = () =>
        {
            for (const opt of this.patchSelect.selectedOptions)
            {
                this.setNewProgramID (opt.value ^ 0);
                return;
            }
        };

        this.digit1.onValueDragged   = newValue => { this.setProgramDigit (0, newValue); }
        this.digit10.onValueDragged  = newValue => { this.setProgramDigit (1, newValue); }
        this.digit100.onValueDragged = newValue => { this.setProgramDigit (2, newValue); }

        this.button1.buttonPress = e => { this.programButtonPressed (1); e.preventDefault(); };
        this.button2.buttonPress = e => { this.programButtonPressed (2); e.preventDefault(); };
        this.button3.buttonPress = e => { this.programButtonPressed (3); e.preventDefault(); };
        this.button4.buttonPress = e => { this.programButtonPressed (4); e.preventDefault(); };
        this.button5.buttonPress = e => { this.programButtonPressed (5); e.preventDefault(); };
        this.button6.buttonPress = e => { this.programButtonPressed (6); e.preventDefault(); };
        this.button7.buttonPress = e => { this.programButtonPressed (7); e.preventDefault(); };
        this.button8.buttonPress = e => { this.programButtonPressed (8); e.preventDefault(); };

        this.stateValueChangeListener = (event) =>
        {
            if (event.key == "currentProgram")
                this.handleCurrentProgramChange (event.value ^ 0);

            if (event.key == "patchName")
                if (event.value)
                    this.patchName.setValue (event.value);

            if (event.key == "patchList")
                if (event.value)
                    this.initialisePatchList (event.value);
        }

        this.patchConnection.addStoredStateValueListener (this.stateValueChangeListener);

        this.updateValues();

        this.patchConnection.requestStoredStateValue ("currentProgram");
        this.patchConnection.requestStoredStateValue ("patchList");
        this.patchConnection.requestStoredStateValue ("patchName");
    }

    disconnectedCallback()
    {
        super.disconnectedCallback?.();
        this.patchConnection?.removeStoredStateValueListener (this.stateValueChangeListener);
    }

    setNewProgramID (newID)
    {
        this.patchConnection.sendStoredStateValue ("currentProgram", newID);
    }

    setProgramDigit (index, value)
    {
        this.setNewProgramID (presets.getIDWithNewDigit (this.lastKnownProgramID, index, value));
    }

    handleCurrentProgramChange (newProgramID)
    {
        this.lastKnownProgramID = newProgramID;
        this.updateValues();
    }

    updateValues()
    {
        const programID = this.lastKnownProgramID;
        const digits = presets.splitIntoDigits (programID);

        this.digit1.setCurrentValue (digits.d0);
        this.digit10.setCurrentValue (digits.d1);
        this.digit100.setCurrentValue (digits.d2);

        this.recordButton.setCurrentValue (this.recordButtonValue);
        this.fileButton.setCurrentValue (this.fileButtonValue);
        this.bankButton.setCurrentValue (this.bankButtonValue);

        this.patchSelect.selectedIndex = presets.getIndexOfID (programID);

        let currentSelectedButton = 0;

        if (this.fileButtonValue > 0)
            currentSelectedButton = digits.d2;
        else if (this.bankButtonValue > 0)
            currentSelectedButton = digits.d1;
        else
            currentSelectedButton = digits.d0;

        this.button1.setCurrentValue (currentSelectedButton == 1 ? 1 : 0);
        this.button2.setCurrentValue (currentSelectedButton == 2 ? 1 : 0);
        this.button3.setCurrentValue (currentSelectedButton == 3 ? 1 : 0);
        this.button4.setCurrentValue (currentSelectedButton == 4 ? 1 : 0);
        this.button5.setCurrentValue (currentSelectedButton == 5 ? 1 : 0);
        this.button6.setCurrentValue (currentSelectedButton == 6 ? 1 : 0);
        this.button7.setCurrentValue (currentSelectedButton == 7 ? 1 : 0);
        this.button8.setCurrentValue (currentSelectedButton == 8 ? 1 : 0);
    }

    programButtonPressed (v)
    {
        v = v % 10;

        if (this.fileButtonValue == 1)
            this.setProgramDigit (2, v);
        else if (this.bankButtonValue == 1)
            this.setProgramDigit (1, v);
        else
            this.setProgramDigit (0, v);
    }

    initialisePatchList (patchNames)
    {
        for (const patch of patchNames)
        {
            const opt = document.createElement ("option");
            opt.value = patch.id;
            opt.text = patch.id + ": " + patch.name;
            this.patchSelect.add (opt);
        }
    }
}

//==============================================================================
class Pro54PatchView extends HTMLElement
{
    constructor (patchConnection)
    {
        super();

        this.patchConnection = patchConnection;

        this.attachShadow ({ mode: "open" });
        this.shadowRoot.innerHTML = this.getHTML();

        this.patchConnection.requestStatusUpdate();

        const container = this.shadowRoot.getElementById ("main");

        for (let child of container.children)
            child.setPatchConnection?.(this.patchConnection);

        this.parameterListener = event =>
        {
            const element = this.shadowRoot.getElementById (event.endpointID);
            element?.setCurrentValue?.(event.value);
        };

        this.midiListener = message =>
        {
            this.keyboardElement?.handleExternalMIDI (message.message);
            this.modWheelElement?.handleExternalMIDI (message.message);
            this.pitchBendElement?.handleExternalMIDI (message.message);
            this.midiBlink?.handleExternalMIDI (message.message);
        };

        this.shadowRoot.addEventListener ("contextmenu", (event) => event.preventDefault());
        this.shadowRoot.addEventListener ('touchstart',  (event) => event.preventDefault(), {passive:false});

        this.keyboardElement  = this.shadowRoot.getElementById ("Keyboard");
        this.modWheelElement  = this.shadowRoot.getElementById ("ModWheel");
        this.pitchBendElement = this.shadowRoot.getElementById ("PitchBend");
        this.midiBlink        = this.shadowRoot.getElementById ("MidiBlink");
        this.programBank      = this.shadowRoot.getElementById ("ProgramBank");

        this.keyboardElement.addEventListener("note-down", (note) => this.sendNoteOnOffToPatch (note.detail.note, true));
        this.keyboardElement.addEventListener("note-up",   (note) => this.sendNoteOnOffToPatch (note.detail.note, false));

        this.hasOnscreenKeyboard = true; // this property tells hosts that they don't need to provide a keyboard

        this.aboutBox = this.shadowRoot.getElementById ("pro54-about-box");
        this.aboutBox.onclick = (e) => this.dismissAboutBox (e);

        const woodenPanel = this.shadowRoot.getElementById ("pro54-wooden-panel");
        woodenPanel.onclick = () => this.showAboutBox();
        const skinSelect = this.shadowRoot.getElementById ("skin-select");
        for (const name of Object.keys (THEMES)) {
            const opt = document.createElement ("option");
            opt.value = name; opt.text = name; skinSelect.add (opt);
        }
        const applySkin = name => {
            const vars = THEMES[name] || THEMES["fin-dsp"];
            const main = this.shadowRoot.getElementById ("main");
            for (const [k, v] of Object.entries (vars)) main.style.setProperty (k, v);
            try { localStorage.setItem ("pro54-skin", name); } catch (e) {}
        };
        skinSelect.onchange = () => applySkin (skinSelect.value);
        let saved = "fin-dsp";
        try { saved = localStorage.getItem ("pro54-skin") || saved; } catch (e) {}
        if (THEMES[saved]) skinSelect.value = saved;
        applySkin (skinSelect.value);

        this.shadowRoot.getElementById ("FilterVersion").setBPFElement (this.shadowRoot.getElementById ("BPF"));
    }

    connectedCallback()
    {
        this.patchConnection.addAllParameterListener (this.parameterListener);
        this.patchConnection.addEndpointListener ("midiIn", this.midiListener);

        // (the controls asked for their values when they were given the connection, but if the
        // view wasn't shown straight away, the answers may have come before this was listening)
        for (let child of this.shadowRoot.getElementById ("main").children)
            if (child.setPatchConnection && child.id)
                this.patchConnection.requestParameterValue (child.id);
    }

    disconnectedCallback()
    {
        this.patchConnection.removeAllParameterListener (this.parameterListener);
        this.patchConnection.removeEndpointListener ("midiIn", this.midiListener);
    }

    getScaleFactorLimits()
    {
        return { minScale: 0.50,
                 maxScale: 1.25 };
    }

    sendNoteOnOffToPatch (note, isOn)
    {
        const controlByte = isOn ? 0x900000 : 0x800000;
        const velocity = 100;

        if (this.patchConnection)
            this.patchConnection.sendMIDIInputEvent ("midiIn", controlByte | (note << 8) | velocity);
    }

    showAboutBox()
    {
        this.aboutBox.style.display = "block";
    }

    dismissAboutBox (event)
    {
        if (event.target.tagName !== 'A')
            this.aboutBox.style.display = "none";
    }

    getHTML()
    {
      const newLocal = `
<style>
* {
  box-sizing: border-box;
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  margin: 0;
  padding: 0;
}

:host {
  background-color: black;
  position: relative;

  /* Stops touch-screen browsers flashing a highlight over whatever element handles a tap */
  -webkit-tap-highlight-color: transparent;
}

#main {
  position: relative;
  background: var(--page, #0a0a0a);
  color: var(--text, #f2f2f2);
  border: 2px solid var(--line, #e02020);
  font-family: Orbitron, Helvetica, Arial, sans-serif;
  width: 762px;
  height: 384px;
  transform: scale(1.5);
  transform-origin: 0% 0%;
}
.section { position:absolute; border:1px solid var(--line); background:linear-gradient(165deg, rgba(255,255,255,.10), transparent 38%, rgba(0,0,0,.28) 100%), repeating-linear-gradient(90deg, rgba(255,255,255,.025) 0 2px, transparent 2px 4px), var(--surface); box-shadow:inset 0 1px 0 rgba(255,255,255,.22), inset 0 -8px 14px rgba(0,0,0,.35), 0 2px 6px rgba(0,0,0,.55); border-radius:4px; }
.section-title { position:absolute; font-size:8px; letter-spacing:.12em; color:var(--heading); font-weight:700; }
#skin-bar { position:absolute; left:0; right:0; top:0; height:24px; display:flex; gap:6px; align-items:center; z-index:5; padding:0 10px; box-sizing:border-box; border-bottom:1px solid var(--line); background:var(--surface); } #skin-bar .notaff { position:absolute; left:50%; transform:translateX(-50%); color:#ffffff; font-size:9px; letter-spacing:.08em; white-space:nowrap; } #skin-bar .skin-wrap { margin-left:auto; display:flex; gap:6px; align-items:center; }
#skin-bar .brand { font-size:11px; font-weight:800; letter-spacing:.14em; color:var(--heading); }
#skin-select { background:var(--surface); color:var(--text); border:1px solid var(--line); font-size:10px; padding:2px; max-width:180px; }
.css-knob { width:100%; height:100%; border-radius:50%; background:
  radial-gradient(circle at 35% 30%, rgba(255,255,255,.95) 0 12%, rgba(255,255,255,.25) 28%, transparent 45%),
  repeating-conic-gradient(from 0deg, #3a3e46 0deg 6deg, #14161a 6deg 12deg),
  radial-gradient(circle at 50% 50%, #d7dbe1 0 34%, #6a7078 52%, #22252b 78%, #0b0c0e 100%);
  border:1px solid rgba(0,0,0,.85); box-shadow:0 3px 6px rgba(0,0,0,.75), inset 0 1px 2px rgba(255,255,255,.55), inset 0 -3px 5px rgba(0,0,0,.65), 0 0 0 2px var(--line); position:relative; box-sizing:border-box; }
.css-knob::after { content:""; position:absolute; inset:22%; border-radius:50%; background:radial-gradient(circle at 38% 32%, #ffffff 0 18%, #c9ced6 45%, #7d838d 78%, #3c4048 100%); box-shadow:inset 0 1px 2px rgba(255,255,255,.9), inset 0 -2px 4px rgba(0,0,0,.45), 0 1px 3px rgba(0,0,0,.6); }
.css-pointer { position:absolute; left:50%; top:8%; width:2px; height:42%; background:#111; box-shadow:0 0 2px rgba(255,255,255,.8); transform-origin:50% 100%; margin-left:-1px; z-index:2; }
.wheel .css-knob { width:100%; height:100%; border-radius:50%; background:
  radial-gradient(circle at 35% 30%, rgba(255,255,255,.95) 0 12%, rgba(255,255,255,.25) 28%, transparent 45%),
  repeating-conic-gradient(from 0deg, #3a3e46 0deg 6deg, #14161a 6deg 12deg),
  radial-gradient(circle at 50% 50%, #d7dbe1 0 34%, #6a7078 52%, #22252b 78%, #0b0c0e 100%);
  border:1px solid rgba(0,0,0,.85); box-shadow:0 3px 6px rgba(0,0,0,.75), inset 0 1px 2px rgba(255,255,255,.55), inset 0 -3px 5px rgba(0,0,0,.65), 0 0 0 2px var(--line); position:relative; box-sizing:border-box; }
.css-knob::after { content:""; position:absolute; inset:22%; border-radius:50%; background:radial-gradient(circle at 38% 32%, #ffffff 0 18%, #c9ced6 45%, #7d838d 78%, #3c4048 100%); box-shadow:inset 0 1px 2px rgba(255,255,255,.9), inset 0 -2px 4px rgba(0,0,0,.45), 0 1px 3px rgba(0,0,0,.6); }
.css-button { width:100%; height:100%; border:1px solid rgba(0,0,0,.8); background:linear-gradient(180deg,#4a4f58 0%,#23262c 45%,#101216 100%); box-shadow:0 2px 4px rgba(0,0,0,.7), inset 0 1px 1px rgba(255,255,255,.45), inset 0 -2px 3px rgba(0,0,0,.6), 0 0 0 1px var(--line); box-sizing:border-box; border-radius:3px; }
.css-button.on { background:var(--mark-bg, var(--line)); }
.programDigit .css-knob, .voices .css-knob { width:100%; height:100%; border-radius:50%; background:
  radial-gradient(circle at 35% 30%, rgba(255,255,255,.95) 0 12%, rgba(255,255,255,.25) 28%, transparent 45%),
  repeating-conic-gradient(from 0deg, #3a3e46 0deg 6deg, #14161a 6deg 12deg),
  radial-gradient(circle at 50% 50%, #d7dbe1 0 34%, #6a7078 52%, #22252b 78%, #0b0c0e 100%);
  border:1px solid rgba(0,0,0,.85); box-shadow:0 3px 6px rgba(0,0,0,.75), inset 0 1px 2px rgba(255,255,255,.55), inset 0 -3px 5px rgba(0,0,0,.65), 0 0 0 2px var(--line); position:relative; box-sizing:border-box; }
.css-knob::after { content:""; position:absolute; inset:22%; border-radius:50%; background:radial-gradient(circle at 38% 32%, #ffffff 0 18%, #c9ced6 45%, #7d838d 78%, #3c4048 100%); box-shadow:inset 0 1px 2px rgba(255,255,255,.9), inset 0 -2px 4px rgba(0,0,0,.45), 0 1px 3px rgba(0,0,0,.6); }
.midiBlink .css-button { width:100%; height:100%; border:1px solid rgba(0,0,0,.8); background:linear-gradient(180deg,#4a4f58 0%,#23262c 45%,#101216 100%); box-shadow:0 2px 4px rgba(0,0,0,.7), inset 0 1px 1px rgba(255,255,255,.45), inset 0 -2px 3px rgba(0,0,0,.6), 0 0 0 1px var(--line); box-sizing:border-box; border-radius:3px; }

.control {
  display: block;
  position: absolute;
  overflow: hidden;
}

.knob {
  width: 20px;
  height: 20px;
}

.button {
  width: 12px;
  height: 18px;
}

.voices {
    width: 20px;
    height: 14px;
}

.wheel {
    width: 10px;
    height: 90px;
}

.midiBlink {
    width: 9px;
    height: 9px;
}

.programDigit {
    width: 10px;
    height: 14px;
}

.programBank {
    width: 100px;
    height: 50px;
}

.programmer {
    width: 100px;
    height: 50px;
}

.patchName {
    position: absolute;
    width: 140px;
    height: 14px;
}

.patchNameText {
    background-color: #330000;
    font-size: 11px;
    font-family: monospace;
    color: #ff0000;
    width: 140px;
    height: 14px;
    border: 0px;
}

::placeholder
{
    color: #dd0000;
}

#PolyModFilterEnv         { left: 13px; top: 66px; }
#PolyModOscB              { left: 36px; top: 66px; }
#PolyModFreqA             { left: 85px; top: 67px; }
#PolyModPWA               { left: 108px; top: 67px; }
#PolyModFilt              { left: 131px; top: 67px; }
#OscAFreq                 { left: 159px; top: 66px; }
#OscASaw                  { left: 188px; top: 67px; }
#OscAPulse                { left: 213px; top: 67px; }
#OscAPW                   { left: 233px; top: 66px; }
#OscASync                 { left: 262px; top: 67px; }
#MixerOscALevel           { left: 321px; top: 66px; }
#MixerOscBLevel           { left: 357px; top: 66px; }
#MixerNoiseLevel          { left: 393px; top: 66px; }
#ExternalInputLevel       { left: 321px; top: 110px; }
#FilterCutoff             { left: 438px; top: 66px; }
#FilterResonance          { left: 472px; top: 66px; }
#FilterEnvAmt             { left: 506px; top: 66px; }
#FilterKeyboardTracking   { left: 540px; top: 66px; }
#FilterAttack             { left: 438px; top: 110px; }
#FilterDecay              { left: 472px; top: 110px; }
#FilterSustain            { left: 506px; top: 110px; }
#FilterRelease            { left: 540px; top: 110px; }
#DelayTime                { left: 614px; top: 66px; }
#DelaySpread              { left: 650px; top: 66px; }
#DelayDepth               { left: 686px; top: 66px; }
#DelayRate                { left: 722px; top: 66px; }
#DelayFeedback            { left: 614px; top: 110px; }
#DelayHiCut               { left: 650px; top: 110px; }
#DelayLoCut               { left: 686px; top: 110px; }
#DelayINV                 { left: 726px; top: 111px; }
#DelayON                  { left: 618px; top: 155px; }
#DelayWet                 { left: 650px; top: 154px; }
#DelaySync                { left: 690px; top: 155px; }
#DelayMidi                { left: 726px; top: 155px; }
#LfoMidiSync              { left: 131px; top: 111px; }
#LfoFrequency             { left: 36px; top: 110px; }
#LfoShapeSaw              { left: 63px; top: 111px; }
#LfoShapeTri              { left: 85px; top: 111px; }
#LfoShapePulse            { left: 108px; top: 111px; }
#OscBFreq                 { left: 159px; top: 110px; }
#OscBFreqFine             { left: 184px; top: 110px; }
#OscBShapeSaw             { left: 213px; top: 111px; }
#OscBShapeTri             { left: 237px; top: 111px; }
#OscBShapePulse           { left: 262px; top: 111px; }
#OscBPWAmount             { left: 283px; top: 110px; }
#OscBSubOsc               { left: 213px; top: 155px; }
#OscBKKeyboardTracking    { left: 237px; top: 155px; }
#WheelModulationLfoNoise  { left: 13px; top: 154px; }
#WheelModulationFreqOscA  { left: 40px; top: 155px; }
#WheelModulationFreqOscB  { left: 63px; top: 155px; }
#WheelModulationPWA       { left: 85px; top: 155px; }
#WheelModulationPWB       { left: 108px; top: 155px; }
#WheelModulationFilter    { left: 131px; top: 155px; }
#Glide                    { left: 159px; top: 154px; }
#Unison                   { left: 188px; top: 155px; }
#AmplifierAttack          { left: 438px; top: 154px; }
#AmplifierDecay           { left: 472px; top: 154px; }
#AmplifierSustain         { left: 506px; top: 154px; }
#AmplifierRelease         { left: 540px; top: 154px; }
#Release                  { left: 397px; top: 111px; }
#Velocity                 { left: 361px; top: 111px; }
#Repeat                   { left: 17px; top: 111px; }
#Drone                    { left: 574px; top: 155px; }
#FilterHPF                { left: 574px; top: 67px; }
#FilterInvertEnv          { left: 574px; top: 111px; }
#Analog                   { left: 258px; top: 154px; }
#MasterTune               { left: 530px; top: 202px; }
#Volume                   { left: 580px; top: 202px; }
#ModWheel                 { left: 52px;   top: 280px; }
#PitchBend                { left: 24px;   top: 280px; }
#FilterVersion            { left: 16px; top: 200px; width: 44px; height: 24px; }
#ActiveVoices             { left: 283px; top: 157px; }
#TestTone                 { left: 626px; top: 203px; }
#MidiBlink                { left: 658px; top: 208px; }
#Digit1                   { left: 173px; top: 205px; }
#Digit10                  { left: 159px; top: 205px; }
#Digit100                 { left: 145px; top: 205px; }
#ProgramButton1           { left: 190px; top: 203px; }
#ProgramButton2           { left: 212px; top: 203px; }
#ProgramButton3           { left: 234px; top: 203px; }
#ProgramButton4           { left: 256px; top: 203px; }
#ProgramButton5           { left: 278px; top: 203px; }
#ProgramButton6           { left: 300px; top: 203px; }
#ProgramButton7           { left: 322px; top: 203px; }
#ProgramButton8           { left: 344px; top: 203px; }
#ProgrammerRecord         { left: 76px; top: 203px; }
#ProgrammerFile           { left: 98px; top: 203px; }
#ProgrammerBank           { left: 120px; top: 203px; }
#PatchName                { left: 360px; top: 205px; width: 140px; height: 14px; }
#BPF                      { left: 574px; top: 89px; }

#Keyboard {
    position: absolute;
    left: 82px;
    top: 275px;
    height: 102px;
}

#program-selector {
    position: absolute;
    left: 360px; top: 204px; width: 140px; height: 16px;
    background: none;
    border: none;
    outline: none;
    opacity: 0;
}

#pro54-wooden-panel {
    position: absolute;
    left: 430px;
    right: 10px;
    top: 242px;
    height: 16px;
    text-align: right;
}

#pro54-about-box {
    display: none;
    background: #00000088;
    position: fixed;
    width: 100%;
    height: 100%;
    font-family: Helvetica;
    font-size: 12px;
}

.pro54-about-box-inner {
    background: #eeeeeeee;
    color: #222;
    position: fixed;
    top: 20%;
    left: 22%;
    right: 22%;
    padding: 20px;
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.5);
}

.pro54-about-box-inner svg {
    float: left;
    margin-right: 1rem;
    margin-bottom: 1rem;
    width: 30%;
}

.pro54-about-box-inner p {
    margin-top: 0.5rem;
    margin-bottom: 0.5rem;
    padding-left: 0.5rem;
}

</style>

<div id="main">
<div class="section" style="left:10px;top: 38px;width:140px;height:150px"></div>
<div class="section" style="left:156px;top: 38px;width:150px;height:150px"></div>
<div class="section" style="left:312px;top: 38px;width:110px;height:150px"></div>
<div class="section" style="left:428px;top: 38px;width:170px;height:150px"></div>
<div class="section" style="left:604px;top: 38px;width:148px;height:150px"></div>
<div class="section-title" style="left:16px;top: 43px">POLY-MOD / LFO</div>
<div class="section-title" style="left:162px;top: 43px">OSCILLATORS</div>
<div class="section-title" style="left:318px;top: 43px">MIXER</div>
<div class="section-title" style="left:434px;top: 43px">FILTER / AMP</div>
<div class="section-title" style="left:610px;top: 43px">DELAY</div>
<div id="skin-bar"><span class="brand">FIN-DSP PRO-54</span><span class="notaff">GPLv3 Cmajor port - not affiliated</span><span class="skin-wrap"><label style="font-size:9px">SKIN</label><select id="skin-select"></select></span></div>
    <pro54-black-knob     id="PolyModFilterEnv"         min-value="0"  max-value="100"   label="PolyMod Source Filt Env"></pro54-black-knob>
    <pro54-black-knob     id="PolyModOscB"              min-value="0"  max-value="100"   label="PolyMod Source Osc B"></pro54-black-knob>
    <pro54-black-button   id="PolyModFreqA"             min-value="0"  max-value="1"     label="PolyMod Dest Freq A"></pro54-black-button>
    <pro54-black-button   id="PolyModPWA"               min-value="0"  max-value="1"     label="PolyMod Dest PWidth A"></pro54-black-button>
    <pro54-black-button   id="PolyModFilt"              min-value="0"  max-value="1"     label="PolyMod Dest Filter"></pro54-black-button>
    <pro54-black-knob     id="OscAFreq"                 min-value="0"  max-value="100"   label="Oscillator A Frequency"></pro54-black-knob>
    <pro54-black-button   id="OscASaw"                  min-value="0"  max-value="1"     label="Oscillator A Sawtooth"></pro54-black-button>
    <pro54-black-button   id="OscAPulse"                min-value="0"  max-value="1"     label="Oscillator A Pulse"></pro54-black-button>
    <pro54-black-knob     id="OscAPW"                   min-value="0"  max-value="100"   label="Oscillator A PulseWidth"></pro54-black-knob>
    <pro54-black-button   id="OscASync"                 min-value="0"  max-value="1"     label="Oscillator A Sync"></pro54-black-button>
    <pro54-black-knob     id="MixerOscALevel"           min-value="0"  max-value="100"   label="Mixer Oscillator A"></pro54-black-knob>
    <pro54-black-knob     id="MixerOscBLevel"           min-value="0"  max-value="100"   label="Mixer Oscillator B"></pro54-black-knob>
    <pro54-black-knob     id="MixerNoiseLevel"          min-value="0"  max-value="100"   label="Mixer Noise"></pro54-black-knob>
    <pro54-black-knob     id="ExternalInputLevel"       min-value="0"  max-value="100"   label="Mixer External Input"></pro54-black-knob>
    <pro54-black-knob     id="FilterCutoff"             min-value="0"  max-value="100"   label="Filter Cutoff"></pro54-black-knob>
    <pro54-black-knob     id="FilterResonance"          min-value="0"  max-value="100"   label="Filter Resonance"></pro54-black-knob>
    <pro54-black-knob     id="FilterEnvAmt"             min-value="0"  max-value="100"   label="Filter Envelope Amount"></pro54-black-knob>
    <pro54-black-knob     id="FilterKeyboardTracking"   min-value="0"  max-value="100"   label="Filter Keyboard Follow"></pro54-black-knob>
    <pro54-black-knob     id="FilterAttack"             min-value="0"  max-value="100"   label="Filter Attack"></pro54-black-knob>
    <pro54-black-knob     id="FilterDecay"              min-value="0"  max-value="100"   label="Filter Decay"></pro54-black-knob>
    <pro54-black-knob     id="FilterSustain"            min-value="0"  max-value="100"   label="Filter Sustain"></pro54-black-knob>
    <pro54-black-knob     id="FilterRelease"            min-value="0"  max-value="100"   label="Filter Release"></pro54-black-knob>
    <pro54-black-knob     id="DelayTime"                min-value="0"  max-value="100"   label="Delay Effect Time"></pro54-black-knob>
    <pro54-black-knob     id="DelaySpread"              min-value="0"  max-value="100"   label="Delay Effect Spread"></pro54-black-knob>
    <pro54-black-knob     id="DelayDepth"               min-value="0"  max-value="100"   label="Delay Effect Depth"></pro54-black-knob>
    <pro54-black-knob     id="DelayRate"                min-value="0"  max-value="100"   label="Delay Effect Rate"></pro54-black-knob>
    <pro54-black-knob     id="DelayFeedback"            min-value="0"  max-value="100"   label="Delay Effect Feedback"></pro54-black-knob>
    <pro54-black-knob     id="DelayHiCut"               min-value="0"  max-value="100"   label="Delay Effect Low Cut"></pro54-black-knob>
    <pro54-black-knob     id="DelayLoCut"               min-value="0"  max-value="100"   label="Delay Effect High Cut"></pro54-black-knob>
    <pro54-black-button   id="DelayINV"                 min-value="0"  max-value="1"     label="Delay Effect Invert"></pro54-black-button>
    <pro54-black-button   id="DelayON"                  min-value="0"  max-value="1"     label="Delay Effect On"></pro54-black-button>
    <pro54-black-knob     id="DelayWet"                 min-value="0"  max-value="100"   label="Delay Effect Wet"></pro54-black-knob>
    <pro54-black-button   id="DelaySync"                min-value="0"  max-value="1"     label="Delay Effect Sync"></pro54-black-button>
    <pro54-black-button   id="DelayMidi"                min-value="0"  max-value="1"     label="Delay Effect MIDI Sync"></pro54-black-button>
    <pro54-black-button   id="LfoMidiSync"              min-value="0"  max-value="1"     label="LFO MIDI Sync"></pro54-black-button>
    <pro54-black-knob     id="LfoFrequency"             min-value="0"  max-value="100"   label="LFO Frequency"></pro54-black-knob>
    <pro54-black-button   id="LfoShapeSaw"              min-value="0"  max-value="1"     label="LFO Sawtooth"></pro54-black-button>
    <pro54-black-button   id="LfoShapeTri"              min-value="0"  max-value="1"     label="LFO Triangle"></pro54-black-button>
    <pro54-black-button   id="LfoShapePulse"            min-value="0"  max-value="1"     label="LFO Pulse"></pro54-black-button>
    <pro54-black-knob     id="OscBFreq"                 min-value="0"  max-value="100"   label="Oscillator B Frequency"></pro54-black-knob>
    <pro54-black-knob     id="OscBFreqFine"             min-value="0"  max-value="100"   label="Oscillator B Freq Fine"></pro54-black-knob>
    <pro54-black-button   id="OscBShapeSaw"             min-value="0"  max-value="1"     label="Oscillator B Sawtooth"></pro54-black-button>
    <pro54-black-button   id="OscBShapeTri"             min-value="0"  max-value="1"     label="Oscillator B Triangle"></pro54-black-button>
    <pro54-black-button   id="OscBShapePulse"           min-value="0"  max-value="1"     label="Oscillator B Pulse"></pro54-black-button>
    <pro54-black-knob     id="OscBPWAmount"             min-value="0"  max-value="100"   label="Oscillator B PulseWidth"></pro54-black-knob>
    <pro54-black-button   id="OscBSubOsc"               min-value="0"  max-value="1"     label="Oscillator B Low Freq"></pro54-black-button>
    <pro54-black-button   id="OscBKKeyboardTracking"    min-value="0"  max-value="1"     label="Oscillator B Key Follow"></pro54-black-button>
    <pro54-black-knob     id="WheelModulationLfoNoise"  min-value="0"  max-value="100"   label="WheelMod LFO-Noise Mix"></pro54-black-knob>
    <pro54-black-button   id="WheelModulationFreqOscA"  min-value="0"  max-value="1"     label="WheelMod Dest Freq A"></pro54-black-button>
    <pro54-black-button   id="WheelModulationFreqOscB"  min-value="0"  max-value="1"     label="WheelMod Dest Freq B"></pro54-black-button>
    <pro54-black-button   id="WheelModulationPWA"       min-value="0"  max-value="1"     label="WheelMod Dest PWidth A"></pro54-black-button>
    <pro54-black-button   id="WheelModulationPWB"       min-value="0"  max-value="1"     label="WheelMod Dest PWidth B"></pro54-black-button>
    <pro54-black-button   id="WheelModulationFilter"    min-value="0"  max-value="1"     label="WheelMod Dest Filter"></pro54-black-button>
    <pro54-black-knob     id="Glide"                    min-value="0"  max-value="100"   label="Glide Time"></pro54-black-knob>
    <pro54-black-button   id="Unison"                   min-value="0"  max-value="1"     label="Unisono Mode"></pro54-black-button>
    <pro54-black-knob     id="AmplifierAttack"          min-value="0"  max-value="100"   label="Amplifier Attack"></pro54-black-knob>
    <pro54-black-knob     id="AmplifierDecay"           min-value="0"  max-value="100"   label="Amplifier Decay"></pro54-black-knob>
    <pro54-black-knob     id="AmplifierSustain"         min-value="0"  max-value="100"   label="Amplifier Sustain"></pro54-black-knob>
    <pro54-black-knob     id="AmplifierRelease"         min-value="0"  max-value="100"   label="Amplifier Release"></pro54-black-knob>
    <pro54-black-button   id="Release"                  min-value="0"  max-value="1"     label="Release on/off"></pro54-black-button>
    <pro54-black-button   id="Velocity"                 min-value="0"  max-value="1"     label="Velocity on/off"></pro54-black-button>
    <pro54-black-button   id="Repeat"                   min-value="0"  max-value="1"     label="LFO Envelope Trigger"></pro54-black-button>
    <pro54-black-button   id="Drone"                    min-value="0"  max-value="1"     label="Amplifier Hold"></pro54-black-button>
    <pro54-black-button   id="FilterHPF"                min-value="0"  max-value="100"   label="Filter HPF-Mode"></pro54-black-button>
    <pro54-black-button   id="FilterInvertEnv"          min-value="0"  max-value="1"     label="Filter Envelope Invert"></pro54-black-button>
    <pro54-black-knob     id="Analog"                   min-value="0"  max-value="100"   label="Analog"></pro54-black-knob>
    <pro54-metal-knob     id="MasterTune"               min-value="0"  max-value="100"   label="Master Tune"></pro54-metal-knob>
    <pro54-metal-knob     id="Volume"                   min-value="0"  max-value="100"   label="Master Volume"></pro54-metal-knob>
    <pro54-wheel          id="ModWheel"                 min-value="0"  max-value="100"   label="Modulation Wheel"></pro54-wheel>
    <pro54-wheel          id="PitchBend"                min-value="0"  max-value="100"   label="Pitch Bend"></pro54-wheel>
    <pro54-filter         id="FilterVersion"            min-value="0"  max-value="1"     label="Filter Version"></pro54-filter>
    <pro54-voices         id="ActiveVoices"             min-value="1"  max-value="32"    label="Active Voices"></pro54-voices>
    <pro54-grey-button    id="TestTone"                 min-value="0"  max-value="1"     label="Test Tone"></pro54-grey-button>

    <pro54-program-bank id="ProgramBank"></pro54-program-bank>
    <pro54-midi-light id="MidiBlink" min-value="0" max-value="1" label="Midi Blink"></pro54-midi-light>
    <pro54-keyboard id="Keyboard"></pro54-keyboard>
    <pro54-bpf id="BPF" min-value="0"  max-value="1" label="BPF"></pro54-bpf>

    <div id="pro54-wooden-panel" style="font-size:8px;color:var(--muted)">GPLv3 Cmajor port - not affiliated with Native Instruments or Sequential - click for about</div>

    <div id="pro54-about-box">
      <div class="pro54-about-box-inner">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="150 140 1620 670">
          <g><path d="M944.511,462.372V587.049H896.558V469.165c0-27.572-13.189-44.757-35.966-44.757-23.577,0-39.958,19.183-39.958,46.755V587.049H773.078V469.165c0-27.572-13.185-44.757-35.962-44.757-22.378,0-39.162,19.581-39.162,46.755V587.049H650.4v-201.4h47.551v28.77c8.39-19.581,28.771-32.766,54.346-32.766,27.572,0,46.353,11.589,56.343,35.166,11.589-23.577,33.57-35.166,65.934-35.166C918.937,381.652,944.511,412.42,944.511,462.372Zm193.422-76.724h47.953v201.4h-47.953V557.876c-6.794,19.581-31.167,33.567-64.335,33.567q-42.558,0-71.928-29.969c-19.183-20.381-28.771-45.155-28.771-75.128s9.588-54.743,28.771-74.726c19.581-20.377,43.556-30.366,71.928-30.366,33.168,0,57.541,13.985,64.335,33.566Zm3.6,100.7c0-17.579-5.993-32.368-17.981-43.953-11.589-11.59-26.374-17.583-43.559-17.583s-31.167,5.993-42.756,17.583c-11.187,11.585-16.783,26.374-16.783,43.953s5.6,32.369,16.783,43.958c11.589,11.589,25.575,17.583,42.756,17.583s31.97-5.994,43.559-17.583C1135.537,518.715,1141.53,503.929,1141.53,486.346Zm84.135,113.49c0,21.177-7.594,29.571-25.575,29.571-2.8,0-7.192-.4-13.185-.8v42.357c4.393.8,11.187,1.2,19.979,1.2,44.355,0,66.734-22.776,66.734-67.932V385.648h-47.953Zm23.978-294.108c-15.987,0-28.774,12.385-28.774,28.372s12.787,28.369,28.774,28.369a28.371,28.371,0,0,0,0-56.741Zm239.674,104.694c21.177,20.381,31.966,45.956,31.966,75.924s-10.789,55.547-31.966,75.928-47.154,30.769-77.926,30.769-56.741-10.392-77.922-30.769-31.966-45.955-31.966-75.928,10.789-55.543,31.966-75.924,47.154-30.768,77.922-30.768S1468.136,390.041,1489.317,410.422Zm-15.585,75.924c0-17.981-5.994-32.766-17.985-44.753-11.988-12.39-26.773-18.383-44.356-18.383-17.981,0-32.766,5.993-44.754,18.383-11.589,11.987-17.583,26.772-17.583,44.753s5.994,32.77,17.583,45.156c11.988,11.987,26.773,17.985,44.754,17.985q26.374,0,44.356-17.985C1467.738,519.116,1473.732,504.331,1473.732,486.346Zm184.122-104.694c-28.373,0-50.349,12.787-59.941,33.964V385.648h-47.551v201.4h47.551v-105.9c0-33.169,21.177-53.948,54.345-53.948a102.566,102.566,0,0,1,19.979,2V382.85A74.364,74.364,0,0,0,1657.854,381.652ZM580.777,569.25l33.909,30.087c-40.644,47.027-92.892,70.829-156.173,70.829-58.637,0-108.567-19.737-149.788-59.8C268.082,570.31,247.763,519.8,247.763,460s20.319-109.726,60.962-149.786c41.221-40.059,91.151-60.38,149.788-60.38,62.119,0,113.789,22.643,154.432,68.507l-33.864,30.134c-16.261-19.069-35.272-32.933-56.978-41.783V486.346H496.536V621.1Q546.954,610.231,580.777,569.25Zm-237.74,9.1A150.247,150.247,0,0,0,396.5,614.04V486.346H370.929V319.387a159.623,159.623,0,0,0-27.892,22.829Q297.187,389.16,297.186,460C297.186,507.229,312.47,547.06,343.037,578.354Zm115.476,46.66a187.178,187.178,0,0,0,27.28-1.94V486.346H474.548V295.666c-5.236-.426-10.567-.677-16.035-.677a177.387,177.387,0,0,0-40.029,4.4V486.346H407.239v131.4A175.161,175.161,0,0,0,458.513,625.014Z" fill="#000" /></g>
        </svg>
        <p>The Pro-54 is a faithful port of the Native Instruments Pro-53 synthesiser.</p>
        <p style="clear: both;">To learn more about Cmajor, please visit us at <b>https://cmajor.dev</b></p>
        <p>The full source code for the Pro-54 is available in our repository - <b>https://github.com/cmajor-lang/cmajor</b></p>
      </div>
    </div>
</div>
`;
        return newLocal;
    }
}

registerCustomElement ("pro54-black-knob", Pro54BlackKnob);
registerCustomElement ("pro54-metal-knob", Pro54MetalKnob);
registerCustomElement ("pro54-black-button", Pro54BlackButton);
registerCustomElement ("pro54-grey-button", Pro54GreyButton);
registerCustomElement ("pro54-orange-button", Pro54OrangeButton);
registerCustomElement ("pro54-voices", Pro54VoicesElement);
registerCustomElement ("pro54-wheel", Pro54WheelElement);
registerCustomElement ("pro54-filter", Pro54FilterElement);
registerCustomElement ("pro54-midi-light", Pro54MIDIActivityLight);
registerCustomElement ("pro54-program-digit", Pro54ProgramDigitElement);
registerCustomElement ("pro54-program-bank", Pro54ProgramBank);
registerCustomElement ("pro54-program-name", Pro54ProgramName);
registerCustomElement ("pro54-patch-view", Pro54PatchView);
registerCustomElement ("pro54-bpf", Pro54BPF);
