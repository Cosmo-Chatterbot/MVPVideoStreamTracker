export default function HelpSection() {
  return (
    <div className="bg-card rounded-radius shadow-md p-6">
      <div className="flex items-start space-x-4">
        <div className="bg-primary/10 rounded-full p-3 shrink-0">
          <i className="fas fa-question text-primary"></i>
        </div>
        <div>
          <h3 className="font-semibold mb-2">How does Video Stitching work?</h3>
          <p className="text-muted-foreground mb-3">
            Upload two or more videos and they will be joined together in order. Use the editing controls
            on each clip to trim, flip, mirror, reverse, or mute audio before stitching.
          </p>

          <div className="border-t border-border pt-3 mt-3">
            <h4 className="font-medium mb-2">Tips for best results:</h4>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li className="flex items-center gap-2">
                <i className="fas fa-check text-primary"></i>
                Use videos with the same resolution and format if possible
              </li>
              <li className="flex items-center gap-2">
                <i className="fas fa-check text-primary"></i>
                Trim clips first — this speeds up processing significantly
              </li>
              <li className="flex items-center gap-2">
                <i className="fas fa-check text-primary"></i>
                "Reverse playback" reverses the entire clip in time
              </li>
              <li className="flex items-center gap-2">
                <i className="fas fa-check text-primary"></i>
                "Remove Audio" strips audio in the final output; "Mute Preview" is preview-only
              </li>
              <li className="flex items-center gap-2">
                <i className="fas fa-check text-primary"></i>
                Output is saved as MP4 and named with the current date and time
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
