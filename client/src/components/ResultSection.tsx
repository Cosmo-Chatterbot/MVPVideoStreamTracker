interface ResultSectionProps {
  outputFile: {
    name: string;
    size: string;
    url: string;
  };
  onDownload: () => void;
  onCreateNew: () => void;
}

export default function ResultSection({
  outputFile,
  onDownload,
  onCreateNew
}: ResultSectionProps) {
  return (
    <div className="bg-card rounded-radius shadow-md p-6 mb-6">
      <h2 className="text-xl font-semibold mb-4">Ready to Download</h2>
      
      <div className="border border-success/20 bg-success/10 rounded-radius p-4 mb-4">
        <div className="flex items-center">
          <i className="fas fa-check-circle text-success mr-3 text-xl"></i>
          <div>
            <p className="font-medium text-success">Stitching complete!</p>
            <p className="text-sm">Your video has been processed successfully.</p>
          </div>
        </div>
      </div>
      
      <div className="border border-border rounded-radius p-4 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="bg-primary w-10 h-10 rounded-radius flex items-center justify-center mr-3">
              <i className="fas fa-file-video text-primary-foreground"></i>
            </div>
            <div>
              <p className="font-medium">{outputFile.name}</p>
              <p className="text-sm text-muted-foreground">{outputFile.size}</p>
            </div>
          </div>
        </div>
      </div>
      
      <button 
        className="w-full bg-success hover:bg-success/90 text-success-foreground py-3 px-4 rounded-radius font-semibold transition-colors mb-3"
        onClick={onDownload}
      >
        <i className="fas fa-download mr-2"></i>
        Download Stitched Video
      </button>
      
      <button 
        className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground py-3 px-4 rounded-radius font-semibold transition-colors"
        onClick={onCreateNew}
      >
        <i className="fas fa-plus mr-2"></i>
        Create Another
      </button>
    </div>
  );
}
