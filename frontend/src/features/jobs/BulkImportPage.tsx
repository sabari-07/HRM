import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { X, Upload, FileText, CheckCircle, XCircle } from "lucide-react";
import { apiClient } from "@/api/client";

interface UploadedFile {
  name: string;
  status: "pending" | "uploading" | "success" | "error";
  error?: string;
}

export const BulkImportPage = () => {
  const { orgSlug, jobId } = useParams();
  const navigate = useNavigate();
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    
    if (selectedFiles.length > 50) {
      alert("Maximum 50 files allowed");
      return;
    }

    const newFiles: UploadedFile[] = selectedFiles.map((file) => ({
      name: file.name,
      status: "pending",
    }));

    setFiles(newFiles);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const droppedFiles = Array.from(e.dataTransfer.files);
    
    if (droppedFiles.length > 50) {
      alert("Maximum 50 files allowed");
      return;
    }

    const newFiles: UploadedFile[] = droppedFiles.map((file) => ({
      name: file.name,
      status: "pending",
    }));

    setFiles(newFiles);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleImport = async () => {
    setUploading(true);

    // Simulate upload process
    for (let i = 0; i < files.length; i++) {
      setFiles((prev) =>
        prev.map((file, index) =>
          index === i ? { ...file, status: "uploading" } : file
        )
      );

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Randomly succeed or fail for demo
      const success = Math.random() > 0.2;

      setFiles((prev) =>
        prev.map((file, index) =>
          index === i
            ? {
                ...file,
                status: success ? "success" : "error",
                error: success ? undefined : "Failed to parse resume",
              }
            : file
        )
      );
    }

    setUploading(false);
    setShowPreview(true);
  };

  const handleCancel = () => {
    navigate(`/app/${orgSlug}/jobs/${jobId}/preview`);
  };

  const successCount = files.filter((f) => f.status === "success").length;
  const errorCount = files.filter((f) => f.status === "error").length;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold">Resumes Bulk Import</h1>
            <button
              onClick={handleCancel}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <X size={20} />
            </button>
          </div>

          {/* Upload Area */}
          {files.length === 0 && (
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center mb-6"
            >
              <Upload className="mx-auto mb-4 text-gray-400" size={48} />
              <h3 className="text-lg font-semibold mb-2">
                Upload Resumes (Max 50)
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Drag and drop resume files here, or click to browse
              </p>
              <input
                type="file"
                multiple
                accept=".pdf,.doc,.docx"
                className="hidden"
                id="bulk-upload"
                onChange={handleFileSelect}
              />
              <label
                htmlFor="bulk-upload"
                className="inline-block px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 cursor-pointer"
              >
                Browse Files
              </label>
              <p className="text-xs text-gray-500 mt-4">
                Supported formats: PDF, DOC, DOCX
              </p>
            </div>
          )}

          {/* File List */}
          {files.length > 0 && (
            <div className="mb-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">
                  Files ({files.length})
                </h3>
                {!uploading && !showPreview && (
                  <button
                    onClick={() => setFiles([])}
                    className="text-sm text-red-600 hover:text-red-700"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* Upload Status */}
              {uploading && (
                <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800">
                    Uploading and parsing resumes... {successCount + errorCount}{" "}
                    / {files.length}
                  </p>
                  <div className="mt-2 w-full bg-blue-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all"
                      style={{
                        width: `${
                          ((successCount + errorCount) / files.length) * 100
                        }%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Summary */}
              {showPreview && (
                <div className="mb-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                  <div className="flex gap-6">
                    <div>
                      <p className="text-sm text-gray-600">Uploaded</p>
                      <p className="text-2xl font-bold text-green-600">
                        {successCount}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Failed</p>
                      <p className="text-2xl font-bold text-red-600">
                        {errorCount}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total</p>
                      <p className="text-2xl font-bold">{files.length}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Files */}
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {files.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <FileText size={20} className="text-gray-400" />
                      <div>
                        <p className="text-sm font-medium">{file.name}</p>
                        {file.error && (
                          <p className="text-xs text-red-600">{file.error}</p>
                        )}
                      </div>
                    </div>
                    <div>
                      {file.status === "pending" && (
                        <span className="text-xs text-gray-500">Pending</span>
                      )}
                      {file.status === "uploading" && (
                        <span className="text-xs text-blue-600">
                          Uploading...
                        </span>
                      )}
                      {file.status === "success" && (
                        <CheckCircle size={20} className="text-green-600" />
                      )}
                      {file.status === "error" && (
                        <XCircle size={20} className="text-red-600" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end gap-3">
            <button
              onClick={handleCancel}
              className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              {showPreview ? "Close" : "Cancel"}
            </button>
            {!showPreview && files.length > 0 && (
              <button
                onClick={handleImport}
                disabled={uploading}
                className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
              >
                {uploading ? "Importing..." : "Import"}
              </button>
            )}
            {showPreview && successCount > 0 && (
              <button
                onClick={handleCancel}
                className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                Done
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
