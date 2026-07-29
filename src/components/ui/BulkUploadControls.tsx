import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Download, Upload } from "lucide-react";
import { Button } from "./Button";
import { Modal } from "./Modal";
import { apiClient } from "../../api/client";

export interface BulkUploadResult {
  total_processed: number;
  success_count: number;
  errors: string[];
}

interface BulkUploadControlsProps {
  templateUrl: string;
  uploadMutationFn: (file: File) => Promise<BulkUploadResult>;
  onSuccess?: () => void;
  entityName: string;
  templateFileName: string;
}

export function BulkUploadControls({ templateUrl, uploadMutationFn, onSuccess, entityName, templateFileName }: BulkUploadControlsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState<BulkUploadResult | null>(null);
  
  const uploadMutation = useMutation({
    mutationFn: uploadMutationFn,
    onSuccess: (data) => {
      setResult(data);
      if (onSuccess) {
        onSuccess();
      }
    },
    onError: (err: Error) => {
      alert(`Upload failed: ${err.message}`);
    }
  });

  const downloadTemplate = async () => {
    try {
      const response = await apiClient.get(templateUrl, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', templateFileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("Failed to download template", err);
      alert("Failed to download template. Please try again.");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadMutation.mutate(file);
    }
    // reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <>
      <div className="flex items-center gap-2">
        <Button type="button" variant="ghost" icon={Download} onClick={downloadTemplate}>
          Template
        </Button>
        <Button 
          type="button" 
          variant="ghost" 
          icon={Upload} 
          disabled={uploadMutation.isPending}
          onClick={() => fileInputRef.current?.click()}
        >
          {uploadMutation.isPending ? "..." : "Upload"}
        </Button>
        <input 
          type="file" 
          accept=".csv" 
          className="hidden" 
          ref={fileInputRef} 
          onChange={handleFileChange}
        />
      </div>

      <Modal open={!!result} title={`${entityName} Upload Result`} onClose={() => setResult(null)} size="md">
        {result && (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-body">
              Processed {result.total_processed} row(s). Successfully imported {result.success_count}.
            </p>
            {result.errors.length > 0 && (
              <div className="flex flex-col gap-2">
                <p className="text-sm font-semibold text-danger">Errors ({result.errors.length}):</p>
                <div className="max-h-60 overflow-y-auto rounded-lg bg-surface border border-danger/20 p-3 text-xs text-danger whitespace-pre-wrap font-mono">
                  {result.errors.join("\n")}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
