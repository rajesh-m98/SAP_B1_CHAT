import os
import asyncio
import base64
import sounddevice as sd
from dotenv import load_dotenv
from sarvamai import AsyncSarvamAI, RealtimeAudioInput, RealtimeEnd

# Load environment variables
load_dotenv()

API_KEY = os.getenv("SARVAM_API_KEY")

if not API_KEY:
    raise ValueError("SARVAM_API_KEY is missing in .env")

# Audio configuration
SAMPLE_RATE = 16000
CHANNELS = 1
BLOCK_SIZE = 1000

async def main():

    client = AsyncSarvamAI(
        api_subscription_key=API_KEY
    )

    loop = asyncio.get_running_loop()

    audio_queue = asyncio.Queue()
    stop_event = asyncio.Event()

    print("\n===================================")
    print("   SARVAM V4 REALTIME SPEECH TO TEXT")
    print("===================================")
    print("Connecting to Sarvam AI...")

    async with client.speech_to_text_realtime_streaming.connect(
        model="saaras:v4",
        language_code="auto",
        mode="transcribe",
        sample_rate=SAMPLE_RATE,
        encoding="linear16",
        stream_type="balanced",
        endpointing="vad",
        silence_duration_ms=2500
    ) as ws:

        print("Connected successfully!")
        print("Microphone is ON.")
        print("Start speaking...")
        print("Recording stops after 3 seconds of silence.\n")

        # Microphone callback
        def audio_callback(indata, frames, time_info, status):

            if status:
                print("Audio status:", status)

            audio_bytes = indata.copy().tobytes()

            loop.call_soon_threadsafe(
                audio_queue.put_nowait,
                audio_bytes
            )

        # Send microphone audio
        async def send_audio():

            with sd.InputStream(
                samplerate=SAMPLE_RATE,
                channels=CHANNELS,
                dtype="int16",
                blocksize=BLOCK_SIZE,
                callback=audio_callback
            ):

                while not stop_event.is_set():

                    try:
                        audio_data = await asyncio.wait_for(
                            audio_queue.get(),
                            timeout=0.1
                        )
                    except asyncio.TimeoutError:
                        continue

                    encoded_audio = base64.b64encode(
                        audio_data
                    ).decode("utf-8")

                    await ws.send_realtime_audio_input(
                        RealtimeAudioInput(
                            audio=encoded_audio
                        )
                    )

            # Gracefully finish the streaming session
            await ws.send_realtime_end(RealtimeEnd())

        # Receive transcription and VAD events
        async def receive_transcription():

            async for message in ws:

                if message.event == "transcript.partial":

                    print(
                        "\rLIVE: " + message.text,
                        end="",
                        flush=True
                    )
                    # with open("live_chat.txt", "a", encoding="utf-8") as file:
                    #                         file.write(message.text + "\n")
                    #                         file.flush()

                elif message.event == "transcript.final":

                    print("\nFINAL: " + message.text)

                    with open("live_chat.txt", "a", encoding="utf-8") as file:
                        file.write(message.text + "\n")
                        file.flush()

                elif message.event == "vad.speech_end":

                    print("\n3 seconds of silence detected.")
                    print("Stopping recording...")

                    stop_event.set()

                elif message.event == "session.end":

                    print("\nTranscription session closed.")
                    break

                elif message.event == "error":

                    print(
                        "\nSarvam Error:",
                        message.code,
                        message.message
                    )

                    if message.is_fatal:
                        stop_event.set()
                        break

        await asyncio.gather(
            send_audio(),
            receive_transcription()
        )

if __name__ == "__main__":

    try:
        asyncio.run(main())

    except KeyboardInterrupt:
        print("\nRecording manually interrupted.")

    except Exception as e:
        print("\nError:", e)