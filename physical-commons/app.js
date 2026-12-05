const materials=[
['stickies','Stickies','Hardware, firmware & documentation','Hardware · firmware · apps','stickies-source.zip'],
['stickies','Stickies','Sensing firmware','HEX','sensing-sticky.hex'],
['stickies','Stickies','Feedback firmware','HEX','feedback-sticky.hex'],
['stickies','Stickies','BLE interface reference','Markdown','stickies-ble-api.md'],
['stickies','Stickies','Original license','Noncommercial','stickies-LICENSE.txt'],
['glove','OpenTouch','Readout PCB Gerbers','ZIP','readout-gerbers.zip'],
['glove','OpenTouch','Large glove · top electrodes','Gerbers · ZIP','glove-top-large.zip'],
['glove','OpenTouch','Large glove · bottom electrodes','Gerbers · ZIP','glove-bottom-large.zip'],
['glove','OpenTouch','Readout bill of materials','CSV','readout-bom.csv'],
['glove','OpenTouch','Readout component placement','CSV','readout-positions.csv'],
['glove','OpenTouch','Large glove cutting outline','SVG','glove-cut-large.svg'],
['glove','OpenTouch','Enclosure · top','STL','housing-top.stl'],
['glove','OpenTouch','Enclosure · bottom','STL','housing-bottom.stl'],
['yarn','Circuit2Yarn','Sensor types & textile integration reference','CSV','circuit2yarn-sensor-reference.csv'],
['yarn','Circuit2Yarn','Fabrication materials reference','CSV','circuit2yarn-build-materials.csv'],
['yarn','Circuit2Yarn','Workflow & source notes','Markdown','circuit2yarn-workflow.md'],
['common','Shared','Session metadata template','Proposed · JSON','session-template.json']];
const files=document.querySelector('#files');materials.forEach(([group,project,title,format,path])=>{const row=document.createElement('div');row.className='file';row.dataset.group=group;row.innerHTML=`<span>${project}</span><strong>${title}</strong><small>${format}</small><a href="/physical-commons/materials/${path}" download data-track="download">Download</a>`;files.append(row)});
document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-filter]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});document.querySelectorAll('.file').forEach(x=>x.hidden=b.dataset.filter!=='all'&&x.dataset.group!==b.dataset.filter)});
