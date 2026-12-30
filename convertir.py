from moviepy import VideoFileClip

video = VideoFileClip("KAROL G - Si Antes Te Hubiera Conocido _ Coke Studio.mp4")

video.audio.write_audiofile(
    "audio.mp3",
    bitrate="192k"
)

video.close()

print("Conversión completada.")