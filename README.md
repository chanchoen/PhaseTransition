# PhaseTransition

**Turn a video, photos or a scan of a real space into a physics simulation.** PhaseTransition is a free desktop app for Windows and macOS. It reconstructs the space with 3D Gaussian Splatting, finds the objects and their relations, simulates them in PhysX, and exports the scene as USD for NVIDIA Isaac Sim.

![Four steps in the app: a garden reconstructed from photos, a relation added to its scene graph, a vase moved in the simulation, and a ball moved by a typed command](media/overview.webp)

**[Download for Windows](https://github.com/chanchoen/PhaseTransition/releases/latest)** · **[Download for macOS](https://github.com/chanchoen/PhaseTransition/releases)** · [Project page with videos](https://chanchoen.github.io/PhaseTransition/) · [Report a problem](https://github.com/chanchoen/PhaseTransition/issues)

## What it does

| Reconstruction | Scene graph |
|:---|:---|
| ![A garden reconstructed as Gaussian splats, with its photos below](media/reconstruction.webp) | ![Table, vase and flowers coloured as objects, with the relations between them](media/scene_graph.webp) |
| Camera poses, depth and Gaussian Splatting from a video, photos or an E57 scan. | Objects found in 3D, by name or all at once, and relations such as *supports* and *attached to*. |
| **Simulation** | **Assistant** |
| ![A vase on a table being pushed in the simulation](media/simulation.webp) | ![The view moved behind the vase after a typed command](media/assistant.webp) |
| Push and move objects, add a URDF robot, and record episodes. | Plain English commands: *"Move ball_3 next to ball_2."* The language model runs on your computer. |

**Sensors.** Place camera, depth and lidar sensors in the scene and watch what they see.

![Camera, depth and lidar sensors over the garden table, with the camera's view shown in the app](media/sensors.webp)

## Performance

185 photos of the [Mip-NeRF 360](https://jonbarron.info/mipnerf360/) *garden*, from the photos alone, with version 0.3.1 (the development version after the published 0.3.0):

| | Pose Solve | Depth Estimation | Gaussian Splatting | PSNR | SSIM | Gaussians |
|:---|---:|---:|---:|---:|---:|---:|
| Windows, RTX 4070 Laptop GPU (8 GB) | 24.3 s | 8.8 s | 39.0 s | 27.63 dB | 0.858 | 749,986 |
| macOS, Apple M1 Pro | 37.8 s | 11.1 s | 98.0 s | 27.62 dB | 0.858 | 749,996 |

It runs on Vulkan, so it does not need CUDA. The [project page](https://chanchoen.github.io/PhaseTransition/#demo) says how this was measured. The reconstruction steps are open source: [phase_reconstruction](https://github.com/chanchoen/phase_reconstruction) (C++, Apache-2.0).

## Requirements

- Windows 10 or 11, 64-bit, with a GPU that has a Vulkan 1.3 driver
- macOS 15.5 or later on a Mac with Apple silicon (M1 or later)
- About 4 GB of free disk space with the AI model

## Install

**Windows**

1. Download `PhaseTransition_<version>_windows_x64-setup.exe` from the [latest release](https://github.com/chanchoen/PhaseTransition/releases/latest).
2. The installer is not code-signed, so Windows SmartScreen may warn. Choose **More info**, then **Run anyway**.
3. Setup offers to download the AI model (about 1.2 GB) for relations, the Assistant and material estimates. Everything else works without it. To get it later, use **PhaseTransition - Download AI Model** in the Start menu.

**macOS**

1. Download `PhaseTransition_<version>_macos_arm64.pkg` from the [releases](https://github.com/chanchoen/PhaseTransition/releases) and open it.
2. The installer is not signed or notarized, so macOS may block it. Open **System Settings → Privacy & Security** and choose **Open Anyway**.
3. The installer downloads the AI model (about 1.2 GB) unless you clear **AI model** under **Customize**. To add it later, run the installer again.

## About this repository

It holds the releases and the project page (`docs/`). The app's source code is not public. Report bugs and requests in [Issues](https://github.com/chanchoen/PhaseTransition/issues).

## License

The app is free for non-commercial use under its [EULA](docs/legal/EULA.txt). Third-party notices: [NOTICE](docs/legal/NOTICE.txt), [app components](docs/legal/THIRD_PARTY_NOTICES_APP.txt), [AI models](docs/legal/MODEL_LICENSES.txt).
