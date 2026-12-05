# Circuit2Yarn: textile sensing reference

Physical Commons summary, retrieved 2026-11-30. This is a reading and planning aid, not original hardware design files.

## From garments to physical data
Choose a yarn that measures the interaction of interest: capacitive contact, inertial motion, light, humidity, or temperature. LED yarns provide feedback. The toolkit describes embroidery, hand-knitting, and weaving. Published demonstrations use an external Arduino and jumper wires. Document placement, orientation, readout configuration, calibration, timestamps, task, and limitations with recordings. Shared AI datasets and a synchronized recording pipeline are not supplied by the toolkit.

## Fabrication overview
Design a thin circuit using serpentine traces and evenly distributed components. Cut copper foil, transfer it onto TPU, assemble any additional layer, solder components, bridge interlayer connections with silver epoxy, and encapsulate components in PDMS. Attach and reinforce leads, apply adhesive, roll, and encapsulate the yarn. The light-sensor example takes about one hour of hands-on work and four hours of PDMS curing. Consult the complete upstream procedure before fabrication; this summary omits assembly and processing details.

## Sources and attribution
Circuit2Yarn: From Planar Circuits to Electronic Yarns for Textile-Based Interactions, CHI 2026. Zhechen Zhao, Jingyi Liu, Tianhong Catherine Yu, Jiaqing Liu, Zeyu Yan, Huaishu Peng, Yiyue Luo, Zhihan Zhang, Tingyu Cheng. Internet of Matter Lab, University of Notre Dame.

- Toolkit: https://wellingtonmiao.github.io/Circuit2Yarn-Toolkit/
- Integration and sensing: https://wellingtonmiao.github.io/Circuit2Yarn-Toolkit/docs/use.html
- Layout: https://wellingtonmiao.github.io/Circuit2Yarn-Toolkit/docs/design.html
- Materials and fabrication: https://wellingtonmiao.github.io/Circuit2Yarn-Toolkit/docs/build.html
- Troubleshooting: https://wellingtonmiao.github.io/Circuit2Yarn-Toolkit/docs/troubleshooting.html
- Repository snapshot: https://github.com/WellingtonMiao/Circuit2Yarn-Toolkit/tree/b30be91f987fe7cccc1c0cc7533e267426fb0b04

The repository README states CC BY-SA 4.0 for website code. No separate hardware license or downloadable CAD/firmware was found in this snapshot. Do not interpret that website license as a hardware license. These original Physical Commons reference summaries (this Markdown and the two accompanying CSV references) are offered under CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/. Technical facts are summarized from the linked documentation; no device testing is claimed.
