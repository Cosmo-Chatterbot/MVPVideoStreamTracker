export default function HelpSection() {
  return (
    <div className="bg-card rounded-radius shadow-md p-6">
      <div className="flex items-start space-x-4">
        <div className="bg-accent/30 rounded-full p-3">
          <i className="fas fa-question text-accent-foreground"></i>
        </div>
        <div>
          <h3 className="font-semibold mb-2">How does Video Stitching work?</h3>
          <p className="text-muted-foreground mb-3">This tool joins two video files together, one after the other. The videos will be combined in the order they are uploaded.</p>
          
          <div className="border-t border-border pt-3 mt-3">
            <h4 className="font-medium mb-2">Tips for best results:</h4>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li className="flex items-center">
                <i className="fas fa-check text-primary mr-2"></i>
                Use videos with the same resolution and format if possible
              </li>
              <li className="flex items-center">
                <i className="fas fa-check text-primary mr-2"></i>
                Larger files will take longer to process
              </li>
              <li className="flex items-center">
                <i className="fas fa-check text-primary mr-2"></i>
                The output file will be named with the current date and time
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
