# ENGS 128 Lab 3 Submission Source Package

## Folders

- `hw/`: Vivado design sources for the Lab 3 audio DSP system.
- `hw/bd/`: Final Vivado block design files.
- `hw/constraints/`: Zybo Z7 XDC constraints used for the final implementation.
- `hw/ip/`: Xilinx IP configuration and memory initialization files used by the FIR filters and DDS lookup table.
- `tb/`: Vivado VHDL simulation/testbench sources, including the full Lab 3 DSP-path testbench.
- `sdk/`: Vitis C application sources for codec configuration and DDS phase-increment control.
- `matlab/`: MATLAB coefficient-generation helper files supplied with the lab.
- `report/`: Postlab report source, locally generated report figures, and netlistsvg paper-design sources.

## Key Files

- `hw/axis_fir_wrapper.vhd`: Selectable stereo AXI Stream FIR wrapper.
- `hw/axis_i2s_wrapper.vhd`: Modified I2S/AXI wrapper with DDS/live-audio source select.
- `hw/axi_dds.vhd`, `hw/axi_dds_S00_AXI.vhd`, `hw/dds_controller.vhd`: AXI-controlled DDS source.
- `hw/audio_passthrough_bd_wrapper.v`: Generated top-level wrapper for the final block design.
- `tb/tb_lab3_dsp_path.vhd`: Full-path simulation for `DDS -> FIFO -> FIR -> FIFO -> I2S Tx`.
- `sdk/main.c`: Vitis application entry point for codec setup and DDS control.
- `report/main.tex`: Postlab report LaTeX source. The final PDF was compiled in Overleaf for Canvas submission.
- `report/netlistsvg/`: JSON/SVG/PNG source artifacts for the generated paper-design figures.

## Source Projects

Generated from:

- Vivado project: `C:\Users\bobmo\Projects\lab_3`
- Lab handout/source folder: `C:\Users\bobmo\Downloads\engs128-lab-3-main`
- Postlab report source: `C:\Users\bobmo\Downloads\main.tex`
