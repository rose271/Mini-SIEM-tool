//To read raw packet data from a CSV file and convert it into structured JavaScript objects that Node.js can easily process
const fs = require('fs');
const {parse} = require('csv-parse/sync'); //import csv-parse module ; this module is used to parse CSV files 
const filePath = "../Packet/capture.csv"; //path to the CSV file that contains the raw packet data
const mysql= require('mysql2/promise');
const pool = require('./database.js');


function isSyN(row){ //is it syn packet
    const flags = row['tcp.flags'];
    const syn = flags & 0x02;
    const ack = flags & 0x10;

    return Boolean(syn) && !Boolean(ack);
}
function sortbyTime(a,b){
    return a.time - b.time;
}


function readCSVFile(filePath) {
const text = fs.readFileSync(filePath, 'utf8');
const records = parse(text, {
  columns: true,
  skip_empty_lines: true,
  relax_column_count: true,
});
  
const packet_syn = [];


for (const row of records) {
   if(!row['ip.src'] || !isSyN(row))
  {
    continue;
  }

  packet_syn.push({
     f_time: row['frame.time_epoch'],
     src: row['ip.src'],
     dst: row['ip.dst'],
     d_port:row['tcp.dstport']
  });

}

packet_syn.sort(sortbyTime);
return  packet_syn;
}


console.log(readCSVFile(filePath));

// //portscan logic
const packets = readCSVFile(filePath);

const portscan = {windowSec: 5 , minPorts: 3};


function groupBysource(packets){
 const bySource = {};
  
 for(const p of packets){
    if(!bySource[p.src]){
        bySource[p.src] = [];
    }
    bySource[p.src].push(p);
 }
 return bySource;
}

function getPort(p){
    return p.d_port;
}

function detectPortscan(packets){
    const alert = [];
for (const list of Object.values(groupBysource(packets))) {
    let start = 0;
    let active = null; // alert for the scan in progress

    for (let end = 0; end < list.length; end++) {
        while (list[end].f_time - list[start].f_time > portscan.windowsec) {
            start++;
        }
        const win = list.slice(start, end + 1);
        const ports = new Set(win.map(getPort));

        if (ports.size < portscan.minPorts) {
            active = null; // scan is over
        } else if (!active) {
            active = {
                a_time: win[0].f_time,
                src: win[0].src,
                dst: win[0].dst,
                type: 'PORT_SCAN',
                severity: ports.size > 3 ? 'Medium' : 'Normal',
                details: { distinctPorts: ports.size, windowSec: portscan.windowsec },
            };
            alert.push(active);
        } else if (ports.size > active.details.distinctPorts) {
            active.details.distinctPorts = ports.size;
            active.severity = ports.size > 3 ? 'Medium' : 'Normal';
        }
    }
}
    return alert;
}

const alerts = detectPortscan(packets);

async function saveAlerts(alerts) {
    try {
        for (const a of alerts) {
            const [result] = await pool.execute(
                `INSERT IGNORE INTO alerts
                (a_time, a_src, a_dst, a_title, a_severity, a_details)
                VALUES (FROM_UNIXTIME(?), ?, ?, ?, ?, ?)`,
                [
                    a.a_time,
                    a.src,
                    a.dst,
                    a.type,
                    a.severity,
                    a.details
                ]
            );

            console.log("Rows inserted:", result.affectedRows);
        }

        console.log("Data insertion process completed!");

    } catch (error) {
        console.log("Database insertion failed:", error.message);
    }
}
// Actually execute the function
saveAlerts(alerts);
