# import sounddevice as sd
# from scipy.io.wavfile import write
# import time

# print("Voice recorder started!")

# duration = 15
# sample_rate = 16000

# print("Recording starts in 3 seconds...")
# time.sleep(3)

# print("Speak now!")

# audio = sd.rec(
#     int(duration * sample_rate),
#     samplerate=sample_rate,
#     channels=1,
#     dtype="int16"
# )

# sd.wait()

# write("audio.wav", sample_rate, audio)

# print("Recording completed!")
# print("audio.wav saved successfully!")