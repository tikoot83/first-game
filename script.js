const canvas =
    document.getElementById("drawingCanvas");

const ctx =
    canvas.getContext("2d");

const colorPicker =
    document.getElementById("colorPicker");

const colorValue =
    document.getElementById("colorValue");

const brushSize =
    document.getElementById("brushSize");

const sizeValue =
    document.getElementById("sizeValue");

const brushButton =
    document.getElementById("brushButton");

const eraserButton =
    document.getElementById("eraserButton");

const undoButton =
    document.getElementById("undoButton");

const clearButton =
    document.getElementById("clearButton");

const emptyMessage =
    document.getElementById("emptyMessage");

const animateButton =
    document.getElementById("animateButton");


let drawing = false;

let erasing = false;

let hasDrawn = false;

let history = [];


/* --------------------------------
   HIGH RESOLUTION CANVAS
-------------------------------- */

function resizeCanvas() {

    const rect =
        canvas.parentElement.getBoundingClientRect();

    const pixelRatio =
        Math.max(window.devicePixelRatio || 1, 1);

    const previous =
        canvas.toDataURL();

    canvas.width =
        rect.width * pixelRatio;

    canvas.height =
        rect.height * pixelRatio;

    canvas.style.width =
        `${rect.width}px`;

    canvas.style.height =
        `${rect.height}px`;

    ctx.setTransform(
        pixelRatio,
        0,
        0,
        pixelRatio,
        0,
        0
    );

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (history.length === 0) {

        saveState();

    } else {

        const image =
            new Image();

        image.onload = () => {

            ctx.drawImage(
                image,
                0,
                0,
                rect.width,
                rect.height
            );

        };

        image.src = previous;
    }
}


window.addEventListener(
    "resize",
    resizeCanvas
);

resizeCanvas();


/* --------------------------------
   SAVE / RESTORE HISTORY
-------------------------------- */

function saveState() {

    history.push(
        canvas.toDataURL()
    );

    if (history.length > 20) {

        history.shift();

    }
}


function restoreState(data) {

    const image =
        new Image();

    image.onload = () => {

        const rect =
            canvas.getBoundingClientRect();

        ctx.clearRect(
            0,
            0,
            rect.width,
            rect.height
        );

        ctx.drawImage(
            image,
            0,
            0,
            rect.width,
            rect.height
        );

    };

    image.src = data;
}


/* --------------------------------
   POINTER POSITION
-------------------------------- */

function getPointerPosition(event) {

    const rect =
        canvas.getBoundingClientRect();

    return {

        x:
            event.clientX - rect.left,

        y:
            event.clientY - rect.top

    };

}


/* --------------------------------
   START DRAWING
-------------------------------- */

function startDrawing(event) {

    drawing = true;

    hasDrawn = true;

    emptyMessage.style.opacity = "0";

    const position =
        getPointerPosition(event);

    ctx.beginPath();

    ctx.moveTo(
        position.x,
        position.y
    );

    draw(event);
}


/* --------------------------------
   DRAW
-------------------------------- */

function draw(event) {

    if (!drawing) return;

    const position =
        getPointerPosition(event);

    ctx.lineWidth =
        Number(brushSize.value);

    ctx.strokeStyle =
        erasing
            ? "rgba(0,0,0,0)"
            : colorPicker.value;

    if (erasing) {

        ctx.globalCompositeOperation =
            "destination-out";

    } else {

        ctx.globalCompositeOperation =
            "source-over";

    }

    ctx.lineTo(
        position.x,
        position.y
    );

    ctx.stroke();

    ctx.beginPath();

    ctx.moveTo(
        position.x,
        position.y
    );
}


/* --------------------------------
   STOP DRAWING
-------------------------------- */

function stopDrawing() {

    if (!drawing) return;

    drawing = false;

    ctx.closePath();

    ctx.globalCompositeOperation =
        "source-over";

    saveState();
}


/* --------------------------------
   POINTER EVENTS
-------------------------------- */

canvas.addEventListener(
    "pointerdown",
    startDrawing
);

canvas.addEventListener(
    "pointermove",
    draw
);

canvas.addEventListener(
    "pointerup",
    stopDrawing
);

canvas.addEventListener(
    "pointercancel",
    stopDrawing
);

canvas.addEventListener(
    "pointerleave",
    stopDrawing
);


/* --------------------------------
   COLOR
-------------------------------- */

colorPicker.addEventListener(
    "input",
    () => {

        colorValue.textContent =
            colorPicker.value.toUpperCase();

        erasing = false;

        brushButton.classList.add("active");

        eraserButton.classList.remove("active");

    }
);


/* --------------------------------
   BRUSH SIZE
-------------------------------- */

brushSize.addEventListener(
    "input",
    () => {

        sizeValue.textContent =
            `${brushSize.value} px`;

    }
);


/* --------------------------------
   BRUSH TOOL
-------------------------------- */

brushButton.addEventListener(
    "click",
    () => {

        erasing = false;

        brushButton.classList.add(
            "active"
        );

        eraserButton.classList.remove(
            "active"
        );

    }
);


/* --------------------------------
   ERASER TOOL
-------------------------------- */

eraserButton.addEventListener(
    "click",
    () => {

        erasing = true;

        eraserButton.classList.add(
            "active"
        );

        brushButton.classList.remove(
            "active"
        );

    }
);


/* --------------------------------
   UNDO
-------------------------------- */

undoButton.addEventListener(
    "click",
    () => {

        if (history.length <= 1) {

            return;

        }

        history.pop();

        restoreState(
            history[history.length - 1]
        );

    }
);


/* --------------------------------
   CLEAR
-------------------------------- */

clearButton.addEventListener(
    "click",
    () => {

        const rect =
            canvas.getBoundingClientRect();

        ctx.clearRect(
            0,
            0,
            rect.width,
            rect.height
        );

        history = [];

        saveState();

        hasDrawn = false;

        emptyMessage.style.opacity = "1";

    }
);


/* --------------------------------
   BRING TO LIFE
-------------------------------- */

animateButton.addEventListener(
    "click",
    () => {

        if (!hasDrawn) {

            animateButton.textContent =
                "DRAW SOMETHING FIRST ✏️";

            setTimeout(() => {

                animateButton.textContent =
                    "✨ BRING TO LIFE";

            }, 1500);

            return;
        }

        animateButton.textContent =
            "✨ COMING ALIVE...";

        setTimeout(() => {

            animateButton.textContent =
                "✨ BRING TO LIFE";

        }, 1500);

    }
);
