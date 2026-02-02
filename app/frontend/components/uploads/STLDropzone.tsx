import { useCallback, useState } from 'react'
import { useDropzone, FileRejection } from 'react-dropzone'
import {
  CubeIcon,
  ArrowUpTrayIcon,
  XMarkIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
} from '@heroicons/react/24/outline'
import clsx from 'clsx'

interface STLDropzoneProps {
  onUpload: (file: File, position?: [number, number]) => void
  onCancel?: () => void
  maxSize?: number // in MB
  className?: string
}

interface UploadState {
  status: 'idle' | 'uploading' | 'success' | 'error'
  progress: number
  error?: string
  file?: File
}

export default function STLDropzone({
  onUpload,
  onCancel,
  maxSize = 50,
  className,
}: STLDropzoneProps) {
  const [uploadState, setUploadState] = useState<UploadState>({
    status: 'idle',
    progress: 0,
  })

  const onDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: FileRejection[]) => {
      if (rejectedFiles.length > 0) {
        const rejection = rejectedFiles[0]
        let errorMessage = 'File rejected'

        if (rejection.errors.some(e => e.code === 'file-too-large')) {
          errorMessage = `File too large. Maximum size is ${maxSize}MB`
        } else if (rejection.errors.some(e => e.code === 'file-invalid-type')) {
          errorMessage = 'Invalid file type. Please upload an STL file'
        }

        setUploadState({
          status: 'error',
          progress: 0,
          error: errorMessage,
        })
        return
      }

      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0]
        setUploadState({
          status: 'uploading',
          progress: 0,
          file,
        })

        // Simulate upload progress (in real app, track actual upload)
        let progress = 0
        const interval = setInterval(() => {
          progress += 10
          setUploadState(prev => ({
            ...prev,
            progress: Math.min(progress, 90),
          }))

          if (progress >= 90) {
            clearInterval(interval)
            // Actually upload the file
            onUpload(file)
            setUploadState({
              status: 'success',
              progress: 100,
              file,
            })
          }
        }, 100)
      }
    },
    [onUpload, maxSize]
  )

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'model/stl': ['.stl'],
      'application/sla': ['.stl'],
      'application/octet-stream': ['.stl'],
    },
    maxSize: maxSize * 1024 * 1024,
    multiple: false,
  })

  const reset = useCallback(() => {
    setUploadState({ status: 'idle', progress: 0 })
  }, [])

  // Render based on upload state
  if (uploadState.status === 'success') {
    return (
      <div className={clsx('bg-gray-800 rounded-lg p-6', className)}>
        <div className="flex flex-col items-center text-center">
          <CheckCircleIcon className="h-12 w-12 text-green-500 mb-3" />
          <h3 className="font-medium text-white mb-1">Upload Complete</h3>
          <p className="text-sm text-gray-400 mb-4">
            {uploadState.file?.name}
          </p>
          <p className="text-xs text-gray-500 mb-4">
            Click on the map to place this landmark
          </p>
          <div className="flex gap-2">
            <button
              onClick={reset}
              className="px-4 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors"
            >
              Upload Another
            </button>
            {onCancel && (
              <button
                onClick={onCancel}
                className="px-4 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors"
              >
                Done
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  if (uploadState.status === 'uploading') {
    return (
      <div className={clsx('bg-gray-800 rounded-lg p-6', className)}>
        <div className="flex flex-col items-center text-center">
          <CubeIcon className="h-12 w-12 text-indigo-400 mb-3 animate-pulse" />
          <h3 className="font-medium text-white mb-1">Uploading...</h3>
          <p className="text-sm text-gray-400 mb-4">
            {uploadState.file?.name}
          </p>
          <div className="w-full bg-gray-700 rounded-full h-2 mb-2">
            <div
              className="bg-indigo-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${uploadState.progress}%` }}
            />
          </div>
          <p className="text-xs text-gray-500">{uploadState.progress}%</p>
        </div>
      </div>
    )
  }

  if (uploadState.status === 'error') {
    return (
      <div className={clsx('bg-gray-800 rounded-lg p-6', className)}>
        <div className="flex flex-col items-center text-center">
          <ExclamationCircleIcon className="h-12 w-12 text-red-500 mb-3" />
          <h3 className="font-medium text-white mb-1">Upload Failed</h3>
          <p className="text-sm text-red-400 mb-4">
            {uploadState.error}
          </p>
          <button
            onClick={reset}
            className="px-4 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={clsx('bg-gray-800 rounded-lg p-4', className)}>
      <h3 className="text-sm font-medium text-gray-400 mb-3">Upload Landmark</h3>

      <div
        {...getRootProps()}
        className={clsx(
          'stl-dropzone cursor-pointer transition-all',
          isDragActive && !isDragReject && 'active border-indigo-500 bg-indigo-500/10',
          isDragReject && 'border-red-500 bg-red-500/10'
        )}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center">
          {isDragActive ? (
            isDragReject ? (
              <>
                <XMarkIcon className="h-10 w-10 text-red-400 mb-2" />
                <p className="text-red-400">Invalid file type</p>
              </>
            ) : (
              <>
                <ArrowUpTrayIcon className="h-10 w-10 text-indigo-400 mb-2" />
                <p className="text-indigo-400">Drop to upload</p>
              </>
            )
          ) : (
            <>
              <CubeIcon className="h-10 w-10 text-gray-500 mb-2" />
              <p className="text-gray-300 mb-1">
                Drag & drop an STL file here
              </p>
              <p className="text-xs text-gray-500">
                or click to browse
              </p>
            </>
          )}
        </div>
      </div>

      <div className="mt-3 text-xs text-gray-500">
        <p>Supported format: STL</p>
        <p>Maximum file size: {maxSize}MB</p>
      </div>

      {onCancel && (
        <button
          onClick={onCancel}
          className="w-full mt-3 px-4 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors"
        >
          Cancel
        </button>
      )}
    </div>
  )
}
