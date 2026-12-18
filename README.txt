AZURE artwork

idle.jpg is the supplied square reference and is used as AZURE's main image.
happy.png, annoyed.png, worried.jpg, sad.jpg, surprised.jpg, thinking.jpg
and distressed.jpg are supplied expression references. The wide reference is
kept as reference-wide.jpg. The images are not redrawn.

Expression paths and mood assignments are centralized in the artwork and
moods objects in ../../app.js. To add an expression, put its image in this
directory, add a path to artwork, then map its mood to that path in moods.
Unassigned moods continue to use the main image.

The color palette is defined by the custom properties at the top of
../../styles.css. --canvas-paper is also used for the drawing canvas export
and saved canvas background.
