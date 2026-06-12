// Get elements from document
const plot=document.getElementById('plot');
const loader=document.getElementById('fileLoad');
const ismodel = document.getElementById('modelType');

//Initialize elements for plotting
var data = null;
var model = null;
var range = null;
var point = null;
var line = null;
var lines = null;

var annos = [];

var xlabel='X';
var ylabel='Y';
var xmin=-1;
var xmax=1;
var ymin=-1;
var ymax=1;


//function for making plot
function makePlot(){


	// Set lower and upper limits of plot, as well as axis type
	let xlower, xupper;
	let ylower, yupper;
	let xtype, ytype;

	// Data to be plotted
	let outData = [];

	//Check if any axis should be log and adjust limits
	if (document.getElementById('xlogplot').checked) {
		xtype='log';
		xlower=Math.log10(xmin);
		xupper=Math.log10(xmax);
	} else {
		xtype='linear';
		xlower=xmin;
		xupper=xmax;
	}

	if (document.getElementById('ylogplot').checked) {
		ytype='log';
		ylower=Math.log10(ymin);
		yupper=Math.log10(ymax);
	} else {
		ytype='linear';
		ylower=ymin;
		yupper=ymax;
	}

	//Populate the array for plotting
	if (data != null) {
		outData.push(data);
	}

	if (model != null && document.getElementById('showmod').checked) {
		outData.push(model);
	}

	if (range != null) {
		outData.push(range);
	}

	if (point != null) {
		outData.push(point);
	}

	if (line != null) {
		outData.push(line);
	}

	if (lines != null) {
		for (let i = 0; i < lines.length; i++) {
			outData.push(lines[i]);
		}
	}

	//Plot via Plotly
	Plotly.react(plot,outData,{
			xaxis:{title:xlabel,range:[xlower,xupper], type:xtype},
			yaxis:{title:ylabel,range:[ylower,yupper], type:ytype},
			paper_bgcolor:'transparent',
			plot_bgcolor:'transparent',
			font:{color:'white'},
			annotations:annos,

	},{responsive:true});

}

// Scale x and y axis to show data and model
function autoscale(includeModel = true, xmin0=null, xmax0=null,ymin0=null,ymax0=null,ybuff=0.0, doPlot=true) {


	if (data == null && model == null) {
        xmin = xmin0 ?? -1;
        xmax = xmax0 ?? 1;
        ymin = ymin0 ?? -1;
        ymax = ymax0 ?? 1;
	} else {

	    xmin = xmin0 ?? -Infinity;
	    xmax = xmax0 ?? Infinity;
	    ymin = ymin0 ?? -Infinity;
	    ymax = ymax0 ?? Infinity;

		if (model != null && includeModel) {
			var xall=model.x;
			var yall=model.y;

			if (data != null){

				xall = [...xall, ...data.x];
				yall = [...yall, ...data.y];

			}
		} else if (data != null){
			var xall=data.x;
			var yall=data.y;	
		} else {
			var xall=model.x;
			var yall=model.y;
		}

		//Filter Arrays

		const filteredX = xall.filter((xVal,index) =>{
			const yVal = yall[index];

			return xVal >= xmin &&
	               xVal <= xmax &&
	               yVal >= ymin &&
	               yVal <= ymax;
		});

		const filteredY = yall.filter((yVal,index) =>{
			const xVal = xall[index];

			return xVal >= xmin &&
	               xVal <= xmax &&
	               yVal >= ymin &&
	               yVal <= ymax;
		});

		xmin = xmin0 ?? Math.min(...filteredX);
		xmax = xmax0 ?? Math.max(...filteredX);
		ymin = ymin0 ?? Math.min(...filteredY);
		ymax = ymax0 ?? Math.max(...filteredY);
		
	}

	//Add a buffer for transit method. Treated as a percent
	if (ybuff!=0.0){
		ymin = ymin*(1.0-ybuff);
		ymax = ymax*(1.0+ybuff);
	}

	document.getElementById('xmin').value=String(xmin);
	document.getElementById('xmax').value=String(xmax);
	document.getElementById('ymin').value=String(ymin);
	document.getElementById('ymax').value=String(ymax);

	if (doPlot==true) {
		if (model==null){
			makePlot();
		} else {
			updateModel();
		}
	}

};

if (ismodel==null) {

	makePlot(); // initialize on load

	//Add Plotting Listeners

	// Reset application
	document.getElementById('reset').addEventListener('click',function(event) {
		// Clear x and y

	    xlabel='X';
	    ylabel='Y';

	    data=null;
	    model=null;

	    if (loader){
			document.getElementById('fileInput').value = '';
		}
	    document.getElementById('xlogplot').checked = false;
	    document.getElementById('ylogplot').checked = false;
		autoscale();

	});


	//Adjust axis manually and then plot in real time
	document.getElementById('axiscontrols').addEventListener('input', function(event) {

		xmin=Number(document.getElementById('xmin').value);
		ymin=Number(document.getElementById('ymin').value);
		xmax=Number(document.getElementById('xmax').value);
		ymax=Number(document.getElementById('ymax').value);  

		makePlot();
	});

	//Autoscale button
	document.getElementById('autoscale').addEventListener('click', function () {
		autoscale();   // defaults to includeModel = true
	});

}

//Change axis type and whether model is being shown
document.getElementById('xlogplot').addEventListener('change', makePlot);
document.getElementById('ylogplot').addEventListener('change', makePlot);

if (loader!=null){

	//Load CSV File
	//If fileLoad button is pressed, trigger a click on fileInput
	loader.addEventListener('click',()=>document.getElementById('fileInput').click());

	//If fileInput triggered, load dataset
	//If model already loaded, recalculate axis for range of CSV Data
	document.getElementById('fileInput').addEventListener('change', function(event) {

		// Clear x and y
	    let xdata=[];
	    let ydata=[];
	    xlabel='X'
	    ylabel='Y'

	    const file = event.target.files[0];

	    let iheader=0;

	    if (file) {
	        const reader = new FileReader();

	        reader.onload = function(e) {
	            const content = e.target.result;

	            //split into rows
	            const rows = content.split(/\r?\n/);

				for (let i = 0; i < rows.length; i++) {

					const row = rows[i].trim();

					if (row === '') continue; // skip empty lines

					    const columns = row.split(',');

					    if (i==0 && isNaN(columns[0])) {
					    	xlabel=columns[0];
					    	ylabel=columns[1];
					    	iheader=1;

					    } else {

						    xdata[i-iheader]=Number(columns[0]);
						    ydata[i-iheader]=Number(columns[1]);
						}

	        	};

				data = { x:xdata, y:ydata, type:'scatter', mode:'lines+markers', name:'Data', line:{color:'#4DA3FF', width:2}, marker:{color:'#4DA3FF'}};

				autoscale(includeModel=false);
				updateModel();
				autoscale()

	    	}

	        reader.readAsText(file);

		}


	});
}
