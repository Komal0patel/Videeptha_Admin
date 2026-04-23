import React, { useState } from 'react';
import { Upload, X, Loader2, FileVideo } from 'lucide-react';
import api from '../services/api';

interface MediaUploaderProps {
    value: string[];
    onChange: (urls: string[]) => void;
    multiple?: boolean;
    accept?: string;
    type?: 'image' | 'video' | 'any';
}

const MediaUploader: React.FC<MediaUploaderProps> = ({
    value = [],
    onChange,
    multiple = false,
    accept = "image/*,video/*",
    type = 'any'
}) => {
    const [uploading, setUploading] = useState(false);

    const isVideo = (url: string) => {
        return url.match(/\.(mp4|webm|ogg|mov)$|^data:video/i);
    };

    const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (!files || files.length === 0) return;

        setUploading(true);
        const newUrls: string[] = [];

        try {
            for (let i = 0; i < files.length; i++) {
                const formData = new FormData();
                formData.append('file', files[i]);

                const response = await api.post('/upload/', formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    }
                });

                if (response.data.url) {
                    newUrls.push(response.data.url);
                }
            }

            if (multiple) {
                onChange([...value, ...newUrls]);
            } else {
                onChange(newUrls);
            }

        } catch (error) {
            console.error("Upload failed", error);
            alert("Upload failed. Please try again.");
        } finally {
            setUploading(false);
            event.target.value = '';
        }
    };

    const removeMedia = (indexToRemove: number) => {
        onChange(value.filter((_, index) => index !== indexToRemove));
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap gap-4">
                {value.map((url, index) => (
                    <div key={index} className="relative w-32 h-32 group">
                        {isVideo(url) ? (
                            <div className="w-full h-full bg-black rounded-xl border border-white/10 overflow-hidden">
                                <video
                                    src={url}
                                    autoPlay
                                    muted
                                    loop
                                    playsInline
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <FileVideo className="text-white" size={24} />
                                </div>
                            </div>
                        ) : (
                            <img
                                src={url}
                                alt={`Uploaded ${index}`}
                                className="w-full h-full object-cover rounded-xl border border-white/10 shadow-lg"
                            />
                        )}
                        <button
                            type="button"
                            onClick={() => removeMedia(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1.5 shadow-xl opacity-0 group-hover:opacity-100 transition-all hover:scale-110 active:scale-90"
                        >
                            <X size={14} />
                        </button>
                    </div>
                ))}

                {(!multiple && value.length > 0) ? null : (
                    <label className="w-32 h-32 flex flex-col items-center justify-center border-2 border-dashed border-white/20 rounded-xl cursor-pointer hover:border-primary-500 hover:bg-primary-500/5 transition-all group active:scale-95">
                        {uploading ? (
                            <Loader2 className="animate-spin text-primary-500" />
                        ) : (
                            <>
                                <div className="p-3 bg-white/5 rounded-2xl mb-2 group-hover:bg-primary-500/10 transition-colors">
                                    {type === 'video' ? <FileVideo className="text-slate-400 group-hover:text-primary-500" size={24} /> : <Upload className="text-slate-400 group-hover:text-primary-500" size={24} />}
                                </div>
                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-primary-500">Upload</span>
                            </>
                        )}
                        <input
                            type="file"
                            className="hidden"
                            onChange={handleUpload}
                            accept={accept}
                            multiple={multiple}
                            disabled={uploading}
                        />
                    </label>
                )}
            </div>
        </div>
    );
};

export default MediaUploader;
