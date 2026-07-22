/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useCallback, useMemo, memo } from 'react';
import Image from 'next/image';

interface AppImageProps {
    src: string;
    alt: string;
    width?: number;
    height?: number;
    className?: string;
    priority?: boolean;
    quality?: number;
    placeholder?: 'blur' | 'empty';
    blurDataURL?: string;
    fill?: boolean;
    sizes?: string;
    onClick?: () => void;
    fallbackSrc?: string;
    loading?: 'lazy' | 'eager';
    unoptimized?: boolean;
    [key: string]: any;
}

const AppImage = memo(function AppImage({
    src,
    alt,
    width,
    height,
    className = '',
    priority = false,
    quality = 75,
    placeholder = 'empty',
    blurDataURL,
    fill = false,
    sizes,
    onClick,
    fallbackSrc = '/assets/images/no_image.png',
    loading = 'lazy',
    unoptimized = false,
    ...props
}: AppImageProps) {
    const [imageSrc, setImageSrc] = useState(src);
    const [hasError, setHasError] = useState(false);

    const isExternalUrl = useMemo(() => typeof imageSrc === 'string' && imageSrc.startsWith('http'), [imageSrc]);
    const resolvedUnoptimized = unoptimized || isExternalUrl;

    const handleError = useCallback(() => {
        if (!hasError && imageSrc !== fallbackSrc) {
            setImageSrc(fallbackSrc);
            setHasError(true);
        }
    }, [hasError, imageSrc, fallbackSrc]);

    const handleLoad = useCallback(() => {
        setHasError(false);
    }, []);

    // Define estilos para prevenir o aviso de alteração de proporção (aspect ratio)
    const imageStyle = useMemo(() => {
        if (fill) return undefined;
        return {
            width: width ? 'auto' : undefined,
            height: height ? 'auto' : undefined,
            ...props.style,
        };
    }, [fill, width, height, props.style]);

    return (
        <div
            className={`relative overflow-hidden ${className}`}
            onClick={onClick}
        >
            <Image
                src={imageSrc}
                alt={alt}
                width={fill ? undefined : width}
                height={fill ? undefined : height}
                priority={priority}
                quality={quality}
                placeholder={placeholder}
                blurDataURL={blurDataURL}
                fill={fill}
                sizes={sizes}
                loading={priority ? undefined : loading}
                unoptimized={resolvedUnoptimized}
                onError={handleError}
                onLoad={handleLoad}
                style={imageStyle}
                {...props}
            />
        </div>
    );
});

AppImage.displayName = 'AppImage';

export default AppImage;