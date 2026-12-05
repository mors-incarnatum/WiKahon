export async function processBrowserPhoto(
    file: File,
    cropSquare: boolean,
    maxEdge: number,
): Promise<
    | { ok: true; data: { blob: Blob; mimeType: string; width: number; height: number } }
    | { ok: false; error: string }
> {
    if (typeof document === "undefined") {
        return { ok: false, error: "Image processing requires a browser environment." };
    }

    const objectUrl = URL.createObjectURL(file);
    try {
        const image = await new Promise<HTMLImageElement>((resolve, reject) => {
            const element = new Image();
            element.onload = () => resolve(element);
            element.onerror = () => reject(new Error("The selected file could not be decoded as an image."));
            element.src = objectUrl;
        });

        const sourceWidth = image.naturalWidth;
        const sourceHeight = image.naturalHeight;
        if (!sourceWidth || !sourceHeight) {
            return { ok: false, error: "The selected image has invalid dimensions." };
        }

        let sourceX = 0;
        let sourceY = 0;
        let croppedWidth = sourceWidth;
        let croppedHeight = sourceHeight;
        if (cropSquare) {
            const side = Math.min(sourceWidth, sourceHeight);
            sourceX = Math.floor((sourceWidth - side) / 2);
            sourceY = Math.floor((sourceHeight - side) / 2);
            croppedWidth = side;
            croppedHeight = side;
        }

        const scale = Math.min(1, maxEdge / Math.max(croppedWidth, croppedHeight));
        const width = Math.max(1, Math.round(croppedWidth * scale));
        const height = Math.max(1, Math.round(croppedHeight * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d");
        if (!context) {
            return { ok: false, error: "Could not prepare image canvas." };
        }
        context.drawImage(image, sourceX, sourceY, croppedWidth, croppedHeight, 0, 0, width, height);

        let outputType = "image/webp";
        if (file.type === "image/png") outputType = "image/png";
        const blob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob(result => {
                if (result) {
                    resolve(result);
                } else {
                    reject(new Error("Failed to encode processed image."));
                }
            }, outputType, 0.88);
        });

        return { ok: true, data: { blob, mimeType: outputType, width, height } };
    } catch (error) {
        if (error instanceof Error) return { ok: false, error: error.message };
        return { ok: false, error: "Could not process image." };
    } finally {
        URL.revokeObjectURL(objectUrl);
    }
}
