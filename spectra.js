// Get elements from document
const modformula=document.getElementById('modelFormula');
const modtype=document.getElementById('modelType');

// Map for plotting individual datasets
const SPECTRA_MAP = {
    Ostar: 'Ostar',
    Bstar: 'Bstar',
    Astar: 'Astar',
    Fstar: 'Fstar',
    Gstar: 'Gstar',
    Kstar: 'Kstar',
    Mstar: 'Mstar',
};

// constants and function for plotting spectra lines
const SPECIES_COLORS = {
    'H':   '#4DA3FF',
    'He':  '#FF6B6B',
    'Ca':  '#50C878',
    'Mg':  '#FFD700',
    'Na':  '#FF8C00',
    'Fe':  '#C0C0C0',
    'TiO': '#DA70D6',
};

const LABEL_GROUP = {
    'Halpha': 'H',  'Hbeta': 'H',
    'HeI':    'He', 'HeII':  'He',
    'CaII':   'Ca', 'CaI':   'Ca',
    'Mg': 'Mg', 'Na': 'Na', 'Fe': 'Fe', 'TiO': 'TiO',
};

var seenGroups = new Set();

function pushLine(wavelength, label) {
    const group = LABEL_GROUP[label] ?? label;
    const color = SPECIES_COLORS[group] ?? '#FFFFFF';
    const firstSeen = !seenGroups.has(group);
    seenGroups.add(group);
    lines.push({
        x: [wavelength, wavelength],
        y: [ymin, ymax],
        type: 'scatter',
        mode: 'lines',
        name: group,
        legendgroup: group,
        showlegend: firstSeen,
        line: { color: color, dash: 'dash', width: 2 },
    });
}

//Calculate model data and then makePlot
function updateModel() {

	// Calculate model if set and show is selected
	if (modtype != null && document.getElementById('showmod').checked){

		if (modtype.value != 'none'){

			var amp=Number(document.getElementById('amp').value);
			var vrad=Number(document.getElementById('vrad').value);
			var c=3.0e5;

			const key = SPECTRA_MAP[modtype.value];

			if (!key) {
				model = null;
				makePlot();
				return;
			}

			const dataset = DATASETS[key];

			if (vrad!=0){
				var wave=dataset.x.map(v => 0.1*(v*vrad/c+v));
			} else {
				var wave = dataset.x.map(v => v * 0.1);
			}

			model = {
			    x: wave,
			    y: dataset.y.map(v => v * amp),
			    type: 'scatter',
			    mode: 'lines',
			    name: 'Model',
			    line: { color: 'orange', width: 2 },
			};

		}

	} else {
		model=null;
	}

	//autoscale(true,xmin,xmax,null,null,0.0,false);
	if (model == null){

		lines=null;

	} else if (Hlines.checked || Helines.checked || Mlines.checked ){

		lines=[]

		seenGroups = new Set();


		if (Hlines.checked == true){
			let hlines=[656.3,486.1];
			let hline_labels=["Halpha","Hbeta"];
			for (let i = 0; i < hlines.length; i++) pushLine(hlines[i], hline_labels[i]);
		}

		if (Helines.checked == true){
			let helines=[447.1,587.6,468.6,541.2];
			let heline_labels=["HeI","HeI","HeII","HeII"];
			for (let i = 0; i < helines.length; i++) pushLine(helines[i], heline_labels[i]);
		}

	    if (Mlines.checked == true){
			//let mlines=[422.7,393.4,396.8,518.4,589.0,630.0,705.0,670.0,620.0,495.0];
			//let mlinelables=["CaI","CaII","CaII","Mg","Na","Fe","TiO","TiO","TiO","TiO"];
			let mlines=[422.7,393.4,396.8,518.4,589.0];
			let mlinelables=["CaI","CaII","CaII","Mg","Na"];
			for (let i = 0; i < mlines.length; i++) pushLine(mlines[i], mlinelables[i]);
	    }

	} else {
		lines = null
	}

	makePlot()

}

//Need axis names to be set here instead of plotting.js
xlabel='Wavelength (nm)';
ylabel='Scaled Flux (erg s<sup>-1</sup> cm <sup>-2</sup> Å<sup>-1</sup> )';
//xmin = Number(document.getElementById('xmin').value);
//xmax = Number(document.getElementById('xmax').value);
//ymin = Number(document.getElementById('ymin').value);
//ymax = Number(document.getElementById('ymax').value);

autoscale(true, 400, 900, 0, 10);

updateModel()


if (modtype!=null){

	document.getElementById('amp').addEventListener('change',function(event) {
		autoscale(true,xmin,xmax,null,null,0.0,false);
		updateModel();
	});

	document.getElementById('showmod').addEventListener('change', updateModel);

	// Reset application
	document.getElementById('reset').addEventListener('click',function(event) {
		// Clear x and y
		xlabel='Wavelength (nm)';
		ylabel='Scaled Flux (erg s<sup>-1</sup> cm <sup>-2</sup> Å<sup>-1</sup> )';

	    data=null
	    model=null


		document.getElementById('fileInput').value = '';
	    document.getElementById('xlogplot').checked = false;
	    document.getElementById('ylogplot').checked = false;


		document.getElementById('showmod').checked = false;
		document.getElementById('Hlines').disabled = true;
		document.getElementById('Helines').disabled = true;
		document.getElementById('Mlines').disabled = true;
		document.getElementById('amp').disabled = true;

		modtype.value='none';
		modformula.innerHTML = '<p></p> <p> --------------- </p>';

		autoscale(includeModel = false, xmin0=400, xmax0=900,ymin0=0,ymax0=10,ybuff=0.0);

		updateModel()
	});

	//Adjust axis manually and then plot in real time
	document.getElementById('axiscontrols').addEventListener('input', function(event) {

		xmin=Number(document.getElementById('xmin').value);
		ymin=Number(document.getElementById('ymin').value);
		xmax=Number(document.getElementById('xmax').value);
		ymax=Number(document.getElementById('ymax').value);  

		updateModel();
	});
	
	//Autoscale button
	document.getElementById('autoscale').addEventListener('click', function () {
		autoscale();   // defaults to includeModel = true
	});

	modtype.addEventListener('change', function(event) {

		let Hlines=document.getElementById('Hlines')
		let Helines=document.getElementById('Helines')
		let Mlines=document.getElementById('Mlines')

		let formula;

		switch(modtype.value) {
			case 'Ostar':
				formula='<p> Spectra Type: O5V </p> <p> T<sub>eff</sub>: 40,000 K </p> <p> Ref: Pickles (1998) </p>';
				break;
			case 'Bstar':
				formula='<p> Spectra Type: B0V </p> <p> T<sub>eff</sub>: 28,000 K </p> <p> Ref: Pickles (1998) </p>';
				 break;
			case 'Astar':
				formula='<p> Spectra Type: A0V </p> <p> T<sub>eff</sub>: 9,500 K </p> <p> Ref: Pickles (1998) </p>';
				break;
			case 'Fstar':
				formula='<p> Spectra Type: F0V </p> <p> T<sub>eff</sub>: 7,200 K </p> <p> Ref: Pickles (1998) </p>';
				break;
			case 'Gstar':
				formula='<p> Spectra Type: G0V </p> <p> T<sub>eff</sub>: 5,800 K </p> <p> Ref: Pickles (1998) </p>';
				break;
			case 'Kstar':
				formula='<p> Spectra Type: K0V </p> <p> T<sub>eff</sub>: 5,200 K </p> <p> Ref: Pickles (1998) </p>';
				break;
			case 'Mstar':
				formula='<p> Spectra Type: M0V </p> <p> T<sub>eff</sub>: 3,800 K </p> <p> Ref: Pickles (1998) </p>';
				break;
			case 'none':
				formula='';
				break;
			case 'default':
				formula='None';
				break;
		}


		modformula.innerHTML = formula;

		if (modtype.value == "none") {
			model=null;

			Hlines.disabled = true;
			Helines.disabled = true;
			Mlines.disabled = true;
			document.getElementById('amp').disabled = true;



		} else if (modtype.value != 'none'){


			Hlines.disabled = false;
			Helines.disabled = false;
			Mlines.disabled = false;
			document.getElementById('amp').disabled = false;


			document.getElementById('showmod').checked = true;

			
		}

		updateModel();

		if (modtype.value=='none' && data==null){
			autoscale(true,400,900,0,10)
		} else if (modtype.value!='none' && data==null) {
			autoscale(true,400,900)
		} else {
			autoscale();
		}
		
		

	});

	document.getElementById('modelParams').addEventListener('input',updateModel);
} else {
	model=null
	if (data==null){
		autoscale(true,400,900,0,10)
	}
}