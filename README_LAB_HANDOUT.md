# ENGS 128 Lab 3 - Streaming Audio DSP

<p align="center">
<img src="figures/lab3_block_diagram.png" style="width:90%; height:auto;">
</p>

## Introduction 

In this lab, you will implement a set of AXI Stream FIR filters to perform real-time digital signal processing (DSP) of streaming stereo audio data. In contrast to the previously design-heavy labs, in this lab you will spend most of your time exploring the *frequency domain,* learning to use tools that enable this exploration, and studying the underlying architecture and implementation of these kinds of filters in hardware.

In this lab, you will learn:
* The basic theory of filtering (what do filters do? How do they interact with the frequency domain? What kinds of filters exist?).
* How to, given a set of coefficients that define the *transfer function* of a filter, implement a filter in hardware using a Xilinx IP core (and explore the underlying architecture). 
* How to evaluate the efficacy of a digital filter implemented in hardware. 

While you have the skills to build your own FIR filters by hand, you will leverage a dedicated FIR filter IP core in this lab. The goal is to learn how to design around the cores and understand how the filters behave once implemented. 

The main contribution of this lab is to insert an audio filtering block between the two AXI stream FIFOs (input and output data buffers) you implemented in Lab 2. Your design should enable you to swap four sets of filters (low-pass, high-pass, band-pass, and band-stop) in and out using the Zybo's onboard switches--and include the option to just loop the audio data for unfiltered pass-through. This will enable you to compare the filtered and unfiltered audio later.

The incremental design, implementation, and test flows are outlined below:

<p align="center">
<img src="figures/lab3_flow.png" style="width:85%; height:auto;">
</p>

---

### Assignment Outline
1. Complete the **prelab** tasks described in the `README.md`:
	* Implement AXI-controlled stereo DDS. Use the [in-class demo code from Week 4](https://github.com/ENGS128/week4-axi-dds-audio) as a starting point. 
	* Generate filter coefficients for the 4 FIR filters using MATLAB `filterDesigner`. Write these coefficients to their respective `.COE` files using the `lab3_write_fir_coe_files.m` script located in this repo's `matlab/` directory.
2. Complete the **design tasks** described in the `README.md`:
	* AXI Stream FIR wrapper design
	* Implement simple audio DSP for hardware validation: ***DDS --> FIFO --> FIR --> FIFO --> I2S Tx***
	* Implement streaming audio DSP: ***I2S Rx --> FIFO --> FIR --> FIFO --> I2S Tx***
2. Give a live **demonstration** of your system during class (see Canvas for due date).
3. Submit your code and **post-lab report** to Canvas (see Canvas for due date).
	* Instructions on the assignment submission components can be found in the `README_Postlab.md` file.
	* Each student will submit their own report and code repository.


#### Learning Objectives
Through completing this lab, you will be able to:
* Like in the previous assignments, solve complex circuit design problems by leveraging the incremental build and test FPGA design flow.
* Build intuition about what signals look like and how signals behave in the *frequency domain*.
* Assemble a variety of FIR filters, notably:
    * Lowpass Filters (LPF)
    * Highpass Filters (HPF)
    * Bandpass Filters (BPF)
    * Bandstop Filters (BSF)
* Solve signal routing and timing consistency problems using logic gates, multiplexers, and D flip-flops. 

#### Technical Documentation & References:
* [Zybo Z7 Reference Manual](https://digilent.com/reference/programmable-logic/zybo-z7/reference-manual)
* [SSM2603 (audio codec) datasheet](https://www.analog.com/media/en/technical-documentation/data-sheets/ssm2603.pdf)
* [User Guide UG585 - Zynq 7000 SoC Technical Reference Manual](https://docs.amd.com/r/en-US/ug585-zynq-7000-SoC-TRM/Zynq-7000-SoC-Technical-Reference-Manual)
* [Product Guide PG149 - FIR Compiler](https://docs.amd.com/r/en-US/pg149-fir-compiler/)

	
---

## Prelab

---

### Implement AXI DDS Audio Controller 

Prior to starting the lab, implement an AXI-controlled stereo audio DDS component to replace the I2S Receiver in your Lab 2 design. By implementing the AXI-Lite interface, we can dynamically change the left and right audio DDS frequencies at runtime, which will allow us to perform real-time hardware validation of our FIR filter block. The VHDL wrapper and SDK are provided in the [AXI DDS Audio GitHub repository](https://github.com/ENGS128/week4-axi-dds-audio)--use this code as a starting point. 

Since our Zybo boards have finite resources, limit your DDS BRAM depth to 2^12 samples.

---

### Generate FIR Filter Coefficients

Design the four FIR filters (LPF, HPF, BPF, BSF) using MATLAB’s `filterDesigner` tool. Your filters should meet the following design specifications: 

* **Sampling rate:** 48 kHz
* **Integer coefficient data width:** 16 bits
* **FIR filter design method:** Generalized Equiripple
* **FIR filter phase delay:** Linear

The passband and stopbands for each of the four filters are described below:
| Filter Type | Passband (Hz) | Stopband (Hz) | Apass (dB) | Astop (dB) |
| ----------- | ------------- | ------------- | ---------- | ---------- |
| Low-pass | < 523 | > 1046 | 1 | 80 |
| High-pass | > 1046 | < 523 | 1 | 80 |
| Band-pass | 261 - 523 | < 131, > 1046 | 1 | 40 |
| Band-stop | < 131, > 1046 | 261 - 523 | 1 | 40 |

Generate filter coefficients 
1. Open the Filter Designer GUI by typing `filterDesigner` in the Command Window.
2. Select the filter type, and fill in the filter response specifications.
3. Generate the coefficients by clicking `Design Filter`.
4. Export the coefficients to the workspace: `File > Export >` set Variable Names, and `Export`.
5. Repeat steps 2-4 for all four FIR filters.
6. Run the MATLAB script (`matlab/lab3_write_fir_coe_files.m`) to save each set of variables to a `.COE` file for Vivado. Note that this script assumes the variable names from Step 4 are `lpf_coe`, `hpf_coe`, `bpf_coe`, and `bsf_coe`--change these to match your variable names.


<details>
<summary> MATLAB Filter Design Screenshots (CLICK TO EXPAND)</summary>

1. Lowpass Filter 

    <p align="center">
    <img src="figures/lpf_filter_design.png" style="width:75%; height:auto;">
    </p>

2. Highpass Filter 

    <p align="center">
    <img src="figures/hpf_filter_design.png" style="width:75%; height:auto;">
    </p>
	
	
3. Bandpass Filter 

    <p align="center">
    <img src="figures/bpf_filter_design.png" style="width:75%; height:auto;">
    </p>
	
	
4. Bandstop Filter 

    <p align="center">
    <img src="figures/bsf_filter_design.png" style="width:75%; height:auto;">
    </p>



Notice how the pairs of filters (lowpass/highpass and bandpass/bandstop) are inverses of each other. The underlying architectures are the same--but the coefficients that define the transfer functions are different. Additionally, notice how the axes are in the frequency domain. Remember that decibels are related to the ratio of $\dfrac{V_{out}}{V_{in}}$. Here, the input to the filter is $V_{in}$ and the resulting scaling of each frequency described by the filter's transfer function plotted above using the MATLAB Filter Designer tool is $V_{out}$. 


</details>

---

## Task 1: Streaming Audio DSP Design & Implementation with DDS

In this task, you will implement a set of FIR filters that you can multiplex between. To test these filters at runtime, we will implement the AXI DDS from the prelab--this component uses AXI-Lite to control the phase increment, which means we can modify the generated frequencies at runtime (using a C application running on the PS). This is an excellent way to validate our hardware implementation of the stereo audio filtering.


At a high level, for this task you will:
* Use the FIR compiler IP to create 4 filters (LPF, HPF, BPF, BSF)
* Design a wrapper that selects one of the 4 filters using onboard switches – route the AXI Stream signals appropriately, and make sure to separate the left and right audio channels before running the data through their respective FIR filters. I recommend using the AXI Stream audio transmitter/receiver components from the I2S wrapper in Lab 2.
* Create a copy of your Lab 2 project. Open the `I2S_wrapper` entity, and replace your I2S Receiver with the AXI-controlled DDS – wire the DDS component to the AXI Stream audio transmitter.
* Write a testbench that simulates the full data path: ***DDS -> AXIS Tx -> FIFO -> FIR -> FIFO -> AXIS Rx -> I2S Tx***.
* Implement ***DDS -> AXIS Tx -> FIFO -> FIR -> FIFO -> AXIS Rx -> I2S Tx -> Headphones (audio out)*** in a block design.
* Create a C application to configure the audio codec and prompt the user for DDS phase increment values. Validate that the filters work as expected for the left and right audio data streams.

---

### AXI Stream FIR Filter Design

Before completing the paper design for the FIR multiplexing circuit, let's get to know the FIR Compiler IP core a little better. For this lab, we are going to build the IP ($4\times$), since we are implementing four different filters. You will configure the IP core using the filter coefficients generated in MATLAB, and you'll constrain it for 24-bit audio data. For detailed screenshots of the IP core configuration, expand the link below:

<details>
<summary> FIR Compiler Configuration Screenshots (CLICK TO EXPAND)</summary>

Let's use the low-pass filter as an example:
    
* Navigate to the IP catalog and find the `FIR compiler` IP Core:
<p align="center">
<img src="figures/ip_catalog_fir_compiler.png" style="width:90%; height:auto;">
</p>

* Do not add this to your block design. Instead, choose to customize the IP (such that we can instantiate it in a wrapper later):
<p align="center">
<img src="figures/customize_ip.png" style="width:40%; height:auto;">
</p>

* On the `Filter Options` tab, name the component (for example, use `fir_lpf` for the low pass filter). Change `Select Source` to `COE File` and upload your provided low-pass filter `.coe` file:
<p align="center">
<img src="figures/lab3_fir_config_1.png" style="width:90%; height:auto;">
</p>

* On the `Channel Specification` tab, set the `Input Sampling Frequency` (in MHz) to `0.048` (a 48 kHz sampling rate). Set the `Clock Frequency` (also in MHz) to `125`. 
<p align="center">
<img src="figures/lab3_fir_config_2.png" style="width:90%; height:auto;">
</p>

* On the `Implementation` tab, set the `Coefficient Width` to `16`. Set the `Input Data Type` to `Signed`. Set the `Input Data Width` to `24` bits. Set the `Output Rounding Mode` to `Truncate LSBs`. Finally, set the `Output Width` to `24` bits (we're just trying to filter the data without changing the size--this is set by our 24-bit ADC/DAC pair).
<p align="center">
<img src="figures/lab3_fir_config_3.png" style="width:90%; height:auto;">
</p>

* There is nothing that you need to change on the `Detailed Implementation` tab:

* On the `Interface` tab, enable `Output TREADY` using the check box:
<p align="center">
<img src="figures/lab3_fir_config_4.png" style="width:90%; height:auto;">
</p>

* Read the `Summary` tab to find the latency for processing a new sample through the filter. Then generate the IP output products.

</details>


The FIR Filter IP is an AXI Stream IP--our goal is to be able to easily swap in and out filters between our two AXI Stream FIFO buffers so we can compare the effects of each filter. Your design task is to implement a multiplexing scheme that enables you to swap in and out the filters using a 2-bit `select` signal:
* `00`: LPF 
* `01`: HPF
* `10`: BPF 
* `11`: BSF

Use an `enable` signal to bypass the filters altogether (audio passthrough when `enable = 0`). This will allow us to compare the performance of the filtered audio with the unfiltered audio. 

Complete the paper design for your AXI stream FIR multiplexing logic, then translate this design to VHDL. 

In your AXI stream FIR wrapper file, you will instantiate two instances of each filter--one for the left audio data, one for the right audio data. Recall that you can find the IP core component declarations and instantiations by navigating to the `IP Sources` lower tab in the `Sources` panel. 

>[!Note]
>Xilinx has several IP cores dedicated to routing AXI Stream data:
>    * AXI Stream Broadcaster -- routes an AXI stream bus to several responder/receiver interfaces
>    * AXI Stream Combiner -- combines multiple AXI stream buses for a single controller/transmitter interface
>    * AXI Stream Data Width Converter -- expands/converts the data width of a stream (for example, to connect a 24-bit bus with a 32-bit bus)
>    * AXI Stream Subset Converter -- converts the data width of a stream (for example, to connect a 32-bit bus with a 24-bit bus)
>
>    None of these do exactly what we want. We are writing our own IP with AXI stream interfaces to enable bare metal control of the MUX switch signal (to be able to use onboard switches instead of the PS AXI Lite interface).

---

### Streaming Audio DSP Design

This lab builds off of your Lab 1 and Lab 2 designs. Create a copy of your Lab 2 project (create a new project, and import a copy of the VHDL sources). Open the `I2S_wrapper` entity, and replace your I2S Receiver with the AXI-controlled DDS – wire the DDS component to the AXI Stream audio transmitter. 

For this task (Task 1), you will implement the dataflow ***DDS -> AXIS Tx -> FIFO -> FIR -> FIFO -> AXIS Rx -> I2S Tx -> Headphones (audio out)***. 

#### Simulation

First, write a testbench to simulate the full data path: *DDS -> AXIS Tx -> FIFO -> FIR -> FIFO -> AXIS Rx -> I2S Tx*. Validate that the AXI Stream handshake is correct through the full design. 

In order for the FIR filter to work, it needs to fill with samples first--this start-up time will not be noticeable to us when we are programming our SoC, but will present a big obstacle for simulation. Because the filter is *frequency dependent*, we need to run the simulation at the correct frequency (48 kHz sampling rate), so testbenching will take up a LOT of time and memory. Knowing this, be extra careful when translating your design to VHDL, as relying on simulation for debugging will be a time-consuming method.


#### Implementation

Create a block design with the Zynq PS and AXI IIC components. Set the fabric clock speed to **125 MHz**.

Add the I2S wrapper, 2 FIFOs, and the FIR wrapper as modules to the block design. Implement the dataflow: ***DDS -> AXIS Tx -> FIFO -> FIR -> FIFO -> AXIS Rx -> I2S Tx ->***.

Your design now has several components that need user input controls:
* Use switches `SW1` and `SW0` to select between the four FIR filters.
	* `00`: LPF 
	* `01`: HPF
	* `10`: BPF 
	* `11`: BSF
* Use switch `SW2` to enable/disable the filters.
	* `0`: no filter (audio passthrough) 
	* `1`: select one of the 4 filters 
* Use switch `SW3` to mute/unmute the audio codec.
	* `0`: unmute 
	* `1`: mute
   
Map these IO to physical pins on the SoC using the `.xdc` constraints file (modify your constraints from Lab 2). 

Validate the block design to assign memory-mapped addresses to the PS AXI interfaces. Create an HDL wrapper, set this file as the top design source, and generate the bitstream. 

Export the `.xsa` file to Vitis. Here you will create a C application to configure the audio codec and control the left and right DDS frequencies. The SDK in the [AXI DDS Audio GitHub repository](https://github.com/ENGS128/week4-axi-dds-audio) works as is, but feel free to modify the code to support your own user interface preferences.


---

## Task 2: Streaming Audio DSP Implementation

Now that your filter logic is working, add the I2S Receiver back into the design – use a switch (`SW3`) to select between I2S Receiver and AXI DDS data, and wire the selected audio data to the AXI Stream audio transmitter.

* Modify the `I2S_wrapper` entity to include both the I2S Receiver and DDS component from Task 1.
* Implement ***(audio in) -> I2S Rx -> AXIS Tx -> FIFO -> FIR -> FIFO -> AXIS Rx -> I2S Tx -> Headphones (audio out)***

Your design should now include the following user input controls:
* Use switches `SW1` and `SW0` to select between the four FIR filters.
	* `00`: LPF 
	* `01`: HPF
	* `10`: BPF 
	* `11`: BSF
* Use switch `SW2` to enable/disable the filters.
	* `0`: no filter (audio passthrough) 
	* `1`: select one of the 4 filters 
* Use switch `SW3` to select the audio input.
	* `0`: DDS controller 
	* `1`: Audio input from the audio codec ADC
* Remove the `mute` control--hard-code the audio codec `mute_n` signal to 1 to keep the audio codec unmuted, or map this signal to one of the Zybo buttons.
* Use a C application to configure the audio codec and control the left and right DDS frequencies via AXI Lite.
	
Play around with the filters and input audio--how does your design perform with different songs? What about a podcast or voice?
* Start by playing the pass-through to hear how it sounds through your system. Is there any crackling sound?
* Now apply the lowpass filter. What happens to the audio? Why do you think this is the case? Repeat this for the highpass, bandpass, and bandstop filters.
* After detailing your findings, compare and contrast your results and discuss the efficacy of the different filters.

---

## Submit
* Paper design for your AXI stream FIR wrapper.
* A summary of any updates made to your VHDL code or paper designs from Lab 1 and Lab 2. Paper designs of updated components should be included in the Lab 3 postlab report.
* Annotated screenshots of the Vivado elaborated designs:
	* AXI stream FIR wrapper from Task 1
	* Modified I2S wrapper from Task 2
* Screenshot of your final Vivado block design (Task 2).
* Annotated simulation screenshots that clearly show the correct timing of the AXI Stream interface signals passing from DDS -> FIFO -> FIR -> FIFO -> I2S Tx.
* Print out of your Vivado synthesis and implementation `Messages` panel (deselect `Info`, and select `Warnings`, `Critical Warnings`, and `Errors`). If any warnings remain, explain why they are benign.

---

## You will demonstrate your design functionality on the assignment due date.

---

## Postlab 

Follow the instructions in `README_Postlab.md`. For the Canvas assignment submission, you will upload:
1. A link to your GitHub repo containing all of your code (source and simulation)
2. A PDF of your post-lab report.
