#!/bin/sh
# Versão larga do vídeo da entrada, para ecrãs deitados: sh scripts/video-largo.sh "<vídeo original>"
# O vídeo é o do ginásio, sem cortes. Só o fundo, à esquerda, é prolongado e desfocado para caber o texto.
set -e
D=public/video
F='[0:v]split=3[a][b][s];[b]crop=310:1280:0:0,hflip,gblur=sigma=16[e];[s]crop=24:1280:286:0,scale=300:1280,gblur=sigma=26[st];[st][e][a]hstack=3,split[h1][h2];[h1]crop=730:1280:0:0,gblur=sigma=12,format=yuv444p[bl];color=black:s=730x1280:r=24,format=gray,geq=lum=255*pow(clip((730-X)/95\,0\,1)\,0.8)[m];[bl][m]alphamerge[bla];[h2][bla]overlay=0:0:shortest=1,format=yuv420p[o]'
ffmpeg -v error -y -i "$1" -filter_complex "$F" -map "[o]" -an -c:v libx264 -preset medium -crf 22 -g 4 -keyint_min 4 -bf 0 -movflags +faststart $D/largo.mp4
ffmpeg -v error -y -i $D/largo.mp4 -vf scale=996:960 -an -c:v libx264 -preset medium -crf 25 -g 4 -bf 0 -movflags +faststart $D/largo-m.mp4
ffmpeg -v error -y -i $D/largo.mp4 -frames:v 1 -c:v libwebp -quality 80 $D/largo-poster.webp
ffmpeg -v error -y -ss 6.9 -i $D/largo.mp4 -frames:v 1 -c:v libwebp -quality 80 $D/largo-final.webp
