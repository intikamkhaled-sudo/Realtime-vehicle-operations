const fs = require('fs');

const collection = {
  info: {
    name: 'Vehicle Data System API',
    description: 'Postman collection for Vehicle Data System backend API endpoints.',
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json'
  },
  variable: [
    { key: 'baseUrl', value: 'http://localhost:3000', type: 'string' },
    { key: 'telemetryId', value: '', type: 'string' },
    { key: 'vehicleID', value: 'VEH123', type: 'string' }
  ],
  item: [
    {
      name: 'Health',
      item: [
        {
          name: 'Health Check',
          event: [
            {
              listen: 'test',
              script: {
                type: 'text/javascript',
                exec: [
                  "pm.test('Status code is 200', function () { pm.response.to.have.status(200); });",
                  "pm.test('Response time is less than 1000ms', function () { pm.expect(pm.response.responseTime).to.be.below(1000); });",
                  "pm.test('Response body is a string', function () { pm.expect(pm.response.text()).to.be.a('string'); });"
                ]
              }
            }
          ],
          request: {
            method: 'GET',
            header: [],
            url: {
              raw: '{{baseUrl}}/',
              host: ['{{baseUrl}}'],
              path: [''],
              query: []
            },
            description: 'Checks that the Vehicle Data System API is running.'
          },
          response: [
            {
              name: 'Health Success',
              originalRequest: {
                method: 'GET',
                header: [],
                url: '{{baseUrl}}/'
              },
              status: 'OK',
              code: 200,
              body: 'Vehicle Data System API is Running'
            }
          ]
        }
      ]
    },
    {
      name: 'Telemetry CRUD',
      item: [
        {
          name: 'Create Telemetry',
          event: [
            {
              listen: 'test',
              script: {
                type: 'text/javascript',
                exec: [
                  'const json = pm.response.json();',
                  "pm.test('Status code is 201', function () { pm.response.to.have.status(201); });",
                  "pm.test('success is true', function () { pm.expect(json.success).to.eql(true); });",
                  "pm.test('Response time is less than 1000ms', function () { pm.expect(pm.response.responseTime).to.be.below(1000); });",
                  "pm.test('Response contains data with an _id', function () { pm.expect(json.data).to.have.property('_id'); });",
                  "if (json.data && json.data._id) { pm.environment.set('telemetryId', json.data._id); }"
                ]
              }
            }
          ],
          request: {
            method: 'POST',
            header: [
              { key: 'Content-Type', value: 'application/json' }
            ],
            body: {
              mode: 'raw',
              raw: JSON.stringify({
                vehicleID: '{{vehicleID}}',
                speed: 45,
                acceleration: 1.5,
                batteryVoltage: 48.5,
                batteryCurrent: 12.3,
                batterySOC: 82,
                batteryTemperature: 30,
                motorTemperature: 55,
                inverterTemperature: 40,
                latitude: 12.34567,
                longitude: 98.76543,
                altitude: 120,
                heading: 180
              }, null, 2)
            },
            url: {
              raw: '{{baseUrl}}/api/telemetry',
              host: ['{{baseUrl}}'],
              path: ['api', 'telemetry']
            },
            description: 'Creates a new telemetry document and saves the returned ID into {{telemetryId}}.'
          },
          response: [
            {
              name: 'Create Telemetry Example',
              originalRequest: {
                method: 'POST',
                header: [
                  { key: 'Content-Type', value: 'application/json' }
                ],
                body: {
                  mode: 'raw',
                  raw: '{ "vehicleID": "{{vehicleID}}", "speed": 45 }'
                },
                url: '{{baseUrl}}/api/telemetry'
              },
              status: 'Created',
              code: 201,
              body: JSON.stringify({ success: true, message: 'Telemetry Saved Successfully', data: { _id: '{{telemetryId}}', vehicleID: '{{vehicleID}}', speed: 45 } }, null, 2)
            }
          ]
        },
        {
          name: 'List Telemetry',
          event: [
            {
              listen: 'test',
              script: {
                type: 'text/javascript',
                exec: [
                  'const json = pm.response.json();',
                  "pm.test('Status code is 200', function () { pm.response.to.have.status(200); });",
                  "pm.test('success is true', function () { pm.expect(json.success).to.eql(true); });",
                  "pm.test('Response contains count and total fields', function () { pm.expect(json).to.have.property('count'); pm.expect(json).to.have.property('total'); });",
                  "pm.test('Response time is less than 1000ms', function () { pm.expect(pm.response.responseTime).to.be.below(1000); });",
                  "pm.test('Data is an array', function () { pm.expect(json.data).to.be.an('array'); });"
                ]
              }
            }
          ],
          request: {
            method: 'GET',
            header: [],
            url: {
              raw: '{{baseUrl}}/api/telemetry',
              host: ['{{baseUrl}}'],
              path: ['api', 'telemetry'],
              query: []
            },
            description: 'Retrieves a list of telemetry documents.'
          },
          response: [
            {
              name: 'List Telemetry Example',
              originalRequest: {
                method: 'GET',
                header: [],
                url: '{{baseUrl}}/api/telemetry'
              },
              status: 'OK',
              code: 200,
              body: JSON.stringify({ success: true, message: 'Telemetry retrieved successfully', page: 1, limit: 10, count: 1, total: 1, data: [{ _id: '{{telemetryId}}', vehicleID: '{{vehicleID}}', speed: 45 }] }, null, 2)
            }
          ]
        },
        {
          name: 'Get Telemetry by ID',
          event: [
            {
              listen: 'test',
              script: {
                type: 'text/javascript',
                exec: [
                  'const json = pm.response.json();',
                  "pm.test('Status code is 200', function () { pm.response.to.have.status(200); });",
                  "pm.test('success is true', function () { pm.expect(json.success).to.eql(true); });",
                  "pm.test('Response contains data object', function () { pm.expect(json.data).to.be.an('object'); });",
                  "pm.test('Returned id matches telemetryId', function () { pm.expect(json.data._id).to.eql(pm.environment.get('telemetryId')); });",
                  "pm.test('Response time is less than 1000ms', function () { pm.expect(pm.response.responseTime).to.be.below(1000); });"
                ]
              }
            }
          ],
          request: {
            method: 'GET',
            header: [],
            url: {
              raw: '{{baseUrl}}/api/telemetry/id/{{telemetryId}}',
              host: ['{{baseUrl}}'],
              path: ['api', 'telemetry', 'id', '{{telemetryId}}'],
              query: []
            },
            description: 'Retrieves telemetry by its MongoDB document ID.'
          },
          response: [
            {
              name: 'Get Telemetry by ID Example',
              originalRequest: {
                method: 'GET',
                header: [],
                url: '{{baseUrl}}/api/telemetry/id/{{telemetryId}}'
              },
              status: 'OK',
              code: 200,
              body: JSON.stringify({ success: true, message: 'Telemetry retrieved successfully', data: { _id: '{{telemetryId}}', vehicleID: '{{vehicleID}}', speed: 45 } }, null, 2)
            }
          ]
        },
        {
          name: 'Update Telemetry',
          event: [
            {
              listen: 'test',
              script: {
                type: 'text/javascript',
                exec: [
                  'const json = pm.response.json();',
                  "pm.test('Status code is 200', function () { pm.response.to.have.status(200); });",
                  "pm.test('success is true', function () { pm.expect(json.success).to.eql(true); });",
                  "pm.test('Response contains updated speed', function () { pm.expect(json.data.speed).to.eql(55); });",
                  "pm.test('Response time is less than 1000ms', function () { pm.expect(pm.response.responseTime).to.be.below(1000); });"
                ]
              }
            }
          ],
          request: {
            method: 'PUT',
            header: [
              { key: 'Content-Type', value: 'application/json' }
            ],
            body: {
              mode: 'raw',
              raw: JSON.stringify({ speed: 55, batterySOC: 88 }, null, 2)
            },
            url: {
              raw: '{{baseUrl}}/api/telemetry/id/{{telemetryId}}',
              host: ['{{baseUrl}}'],
              path: ['api', 'telemetry', 'id', '{{telemetryId}}'],
              query: []
            },
            description: 'Updates an existing telemetry record by ID.'
          },
          response: [
            {
              name: 'Update Telemetry Example',
              originalRequest: {
                method: 'PUT',
                header: [
                  { key: 'Content-Type', value: 'application/json' }
                ],
                body: { mode: 'raw', raw: '{ "speed": 55, "batterySOC": 88 }' },
                url: '{{baseUrl}}/api/telemetry/id/{{telemetryId}}'
              },
              status: 'OK',
              code: 200,
              body: JSON.stringify({ success: true, message: 'Telemetry updated successfully', data: { _id: '{{telemetryId}}', speed: 55, batterySOC: 88 } }, null, 2)
            }
          ]
        },
        {
          name: 'Delete Telemetry',
          event: [
            {
              listen: 'test',
              script: {
                type: 'text/javascript',
                exec: [
                  'const json = pm.response.json();',
                  "pm.test('Status code is 200', function () { pm.response.to.have.status(200); });",
                  "pm.test('success is true', function () { pm.expect(json.success).to.eql(true); });",
                  "pm.test('Response contains delete confirmation', function () { pm.expect(json.message).to.eql('Telemetry deleted successfully'); });",
                  "pm.test('Response time is less than 1000ms', function () { pm.expect(pm.response.responseTime).to.be.below(1000); });"
                ]
              }
            }
          ],
          request: {
            method: 'DELETE',
            header: [],
            url: {
              raw: '{{baseUrl}}/api/telemetry/id/{{telemetryId}}',
              host: ['{{baseUrl}}'],
              path: ['api', 'telemetry', 'id', '{{telemetryId}}'],
              query: []
            },
            description: 'Deletes a telemetry document by ID.'
          },
          response: [
            {
              name: 'Delete Telemetry Example',
              originalRequest: {
                method: 'DELETE',
                header: [],
                url: '{{baseUrl}}/api/telemetry/id/{{telemetryId}}'
              },
              status: 'OK',
              code: 200,
              body: JSON.stringify({ success: true, message: 'Telemetry deleted successfully' }, null, 2)
            }
          ]
        }
      ]
    },
    {
      name: 'Filtering',
      item: [
        {
          name: 'Filter by vehicleID',
          event: [
            {
              listen: 'test',
              script: {
                type: 'text/javascript',
                exec: [
                  'const json = pm.response.json();',
                  "pm.test('Status code is 200', function () { pm.response.to.have.status(200); });",
                  "pm.test('success is true', function () { pm.expect(json.success).to.eql(true); });",
                  "pm.test('All returned telemetry match vehicleID', function () { pm.expect(json.data.every(item => item.vehicleID === pm.environment.get('vehicleID'))).to.be.true; });",
                  "pm.test('Response time is less than 1000ms', function () { pm.expect(pm.response.responseTime).to.be.below(1000); });"
                ]
              }
            }
          ],
          request: {
            method: 'GET',
            header: [],
            url: {
              raw: '{{baseUrl}}/api/telemetry?vehicleID={{vehicleID}}',
              host: ['{{baseUrl}}'],
              path: ['api', 'telemetry'],
              query: [
                { key: 'vehicleID', value: '{{vehicleID}}' }
              ]
            },
            description: 'Filters telemetry by `vehicleID`.'
          }
        },
        {
          name: 'Filter by speed range',
          event: [
            {
              listen: 'test',
              script: {
                type: 'text/javascript',
                exec: [
                  'const json = pm.response.json();',
                  "pm.test('Status code is 200', function () { pm.response.to.have.status(200); });",
                  "pm.test('success is true', function () { pm.expect(json.success).to.eql(true); });",
                  "pm.test('All returned telemetry are within the speed range', function () { pm.expect(json.data.every(item => item.speed >= 10 && item.speed <= 50)).to.be.true; });",
                  "pm.test('Response time is less than 1000ms', function () { pm.expect(pm.response.responseTime).to.be.below(1000); });"
                ]
              }
            }
          ],
          request: {
            method: 'GET',
            header: [],
            url: {
              raw: '{{baseUrl}}/api/telemetry?minSpeed=10&maxSpeed=50',
              host: ['{{baseUrl}}'],
              path: ['api', 'telemetry'],
              query: [
                { key: 'minSpeed', value: '10' },
                { key: 'maxSpeed', value: '50' }
              ]
            },
            description: 'Filters telemetry by minimum and maximum speed values.'
          }
        }
      ]
    },
    {
      name: 'Pagination',
      item: [
        {
          name: 'Paginate telemetry list',
          event: [
            {
              listen: 'test',
              script: {
                type: 'text/javascript',
                exec: [
                  'const json = pm.response.json();',
                  "pm.test('Status code is 200', function () { pm.response.to.have.status(200); });",
                  "pm.test('success is true', function () { pm.expect(json.success).to.eql(true); });",
                  "pm.test('Page and limit are returned', function () { pm.expect(json.page).to.eql(2); pm.expect(json.limit).to.eql(10); });",
                  "pm.test('Response time is less than 1000ms', function () { pm.expect(pm.response.responseTime).to.be.below(1000); });"
                ]
              }
            }
          ],
          request: {
            method: 'GET',
            header: [],
            url: {
              raw: '{{baseUrl}}/api/telemetry?page=2&limit=10',
              host: ['{{baseUrl}}'],
              path: ['api', 'telemetry'],
              query: [
                { key: 'page', value: '2' },
                { key: 'limit', value: '10' }
              ]
            },
            description: 'Requests the second page of telemetry with a limit of 10 results.'
          }
        }
      ]
    },
    {
      name: 'Sorting',
      item: [
        {
          name: 'Sort telemetry by descending speed',
          event: [
            {
              listen: 'test',
              script: {
                type: 'text/javascript',
                exec: [
                  'const json = pm.response.json();',
                  "pm.test('Status code is 200', function () { pm.response.to.have.status(200); });",
                  "pm.test('success is true', function () { pm.expect(json.success).to.eql(true); });",
                  "pm.test('Data is sorted by descending speed', function () { pm.expect(json.data).to.be.an('array'); if (json.data.length > 1) { for (let i = 1; i < json.data.length; i++) { pm.expect(json.data[i].speed).to.be.at.most(json.data[i - 1].speed); } } });",
                  "pm.test('Response time is less than 1000ms', function () { pm.expect(pm.response.responseTime).to.be.below(1000); });"
                ]
              }
            }
          ],
          request: {
            method: 'GET',
            header: [],
            url: {
              raw: '{{baseUrl}}/api/telemetry?sort=-speed',
              host: ['{{baseUrl}}'],
              path: ['api', 'telemetry'],
              query: [
                { key: 'sort', value: '-speed' }
              ]
            },
            description: 'Sorts telemetry results by descending speed.'
          }
        },
        {
          name: 'Sort telemetry by batterySOC',
          event: [
            {
              listen: 'test',
              script: {
                type: 'text/javascript',
                exec: [
                  'const json = pm.response.json();',
                  "pm.test('Status code is 200', function () { pm.response.to.have.status(200); });",
                  "pm.test('success is true', function () { pm.expect(json.success).to.eql(true); });",
                  "pm.test('Data is sorted by batterySOC', function () { pm.expect(json.data).to.be.an('array'); if (json.data.length > 1) { for (let i = 1; i < json.data.length; i++) { pm.expect(json.data[i].batterySOC).to.be.at.most(json.data[i - 1].batterySOC); } } });",
                  "pm.test('Response time is less than 1000ms', function () { pm.expect(pm.response.responseTime).to.be.below(1000); });"
                ]
              }
            }
          ],
          request: {
            method: 'GET',
            header: [],
            url: {
              raw: '{{baseUrl}}/api/telemetry?sort=-batterySOC',
              host: ['{{baseUrl}}'],
              path: ['api', 'telemetry'],
              query: [
                { key: 'sort', value: '-batterySOC' }
              ]
            },
            description: 'Sorts telemetry results by descending battery state of charge.'
          }
        }
      ]
    },
    {
      name: 'Statistics',
      item: [
        {
          name: 'Telemetry Statistics',
          event: [
            {
              listen: 'test',
              script: {
                type: 'text/javascript',
                exec: [
                  'const json = pm.response.json();',
                  "pm.test('Status code is 200', function () { pm.response.to.have.status(200); });",
                  "pm.test('success is true', function () { pm.expect(json.success).to.eql(true); });",
                  "pm.test('Response contains stats data', function () { pm.expect(json.data).to.be.an('object'); pm.expect(json.data).to.have.property('totalRecords'); pm.expect(json.data).to.have.property('totalVehicles'); });",
                  "pm.test('Response time is less than 1000ms', function () { pm.expect(pm.response.responseTime).to.be.below(1000); });"
                ]
              }
            }
          ],
          request: {
            method: 'GET',
            header: [],
            url: {
              raw: '{{baseUrl}}/api/telemetry/stats',
              host: ['{{baseUrl}}'],
              path: ['api', 'telemetry', 'stats'],
              query: []
            },
            description: 'Retrieves aggregated telemetry statistics for the dashboard.'
          },
          response: [
            {
              name: 'Telemetry Stats Example',
              originalRequest: {
                method: 'GET',
                header: [],
                url: '{{baseUrl}}/api/telemetry/stats'
              },
              status: 'OK',
              code: 200,
              body: JSON.stringify({ success: true, message: 'Telemetry stats retrieved successfully', data: { totalRecords: 10, totalVehicles: 3, averageSpeed: 42.5, maxSpeed: 90, minSpeed: 5, averageBatterySOC: 76.3, maxBatteryTemperature: 48, maxMotorTemperature: 85, latestRecordTime: '2026-07-08T12:34:56.000Z' } }, null, 2)
            }
          ]
        }
      ]
    },
    {
      name: 'Vehicle',
      item: [
        {
          name: 'Latest Telemetry for Vehicle',
          event: [
            {
              listen: 'test',
              script: {
                type: 'text/javascript',
                exec: [
                  'const json = pm.response.json();',
                  "pm.test('Status code is 200', function () { pm.response.to.have.status(200); });",
                  "pm.test('success is true', function () { pm.expect(json.success).to.eql(true); });",
                  "pm.test('Returned telemetry matches vehicleID', function () { pm.expect(json.data.vehicleID).to.eql(pm.environment.get('vehicleID')); });",
                  "pm.test('Response time is less than 1000ms', function () { pm.expect(pm.response.responseTime).to.be.below(1000); });"
                ]
              }
            }
          ],
          request: {
            method: 'GET',
            header: [],
            url: {
              raw: '{{baseUrl}}/api/telemetry/vehicle/{{vehicleID}}',
              host: ['{{baseUrl}}'],
              path: ['api', 'telemetry', 'vehicle', '{{vehicleID}}'],
              query: []
            },
            description: 'Retrieves the latest telemetry record for a specific vehicle ID.'
          }
        }
      ]
    },
    {
      name: 'Validation',
      item: [
        {
          name: 'Create telemetry validation error',
          event: [
            {
              listen: 'test',
              script: {
                type: 'text/javascript',
                exec: [
                  'const json = pm.response.json();',
                  "pm.test('Status code is 400', function () { pm.response.to.have.status(400); });",
                  "pm.test('success is false', function () { pm.expect(json.success).to.eql(false); });",
                  "pm.test('Validation message is returned', function () { pm.expect(json.message).to.be.a('string'); });",
                  "pm.test('Response time is less than 1000ms', function () { pm.expect(pm.response.responseTime).to.be.below(1000); });"
                ]
              }
            }
          ],
          request: {
            method: 'POST',
            header: [
              { key: 'Content-Type', value: 'application/json' }
            ],
            body: {
              mode: 'raw',
              raw: JSON.stringify({ speed: 45 }, null, 2)
            },
            url: {
              raw: '{{baseUrl}}/api/telemetry',
              host: ['{{baseUrl}}'],
              path: ['api', 'telemetry']
            },
            description: 'Submits invalid telemetry with missing required fields to verify validation errors.'
          }
        },
        {
          name: 'Update telemetry validation error',
          event: [
            {
              listen: 'test',
              script: {
                type: 'text/javascript',
                exec: [
                  'const json = pm.response.json();',
                  "pm.test('Status code is 400', function () { pm.response.to.have.status(400); });",
                  "pm.test('success is false', function () { pm.expect(json.success).to.eql(false); });",
                  "pm.test('Validation message is returned', function () { pm.expect(json.message).to.be.a('string'); });",
                  "pm.test('Response time is less than 1000ms', function () { pm.expect(pm.response.responseTime).to.be.below(1000); });"
                ]
              }
            }
          ],
          request: {
            method: 'PUT',
            header: [
              { key: 'Content-Type', value: 'application/json' }
            ],
            body: {
              mode: 'raw',
              raw: JSON.stringify({ speed: -5 }, null, 2)
            },
            url: {
              raw: '{{baseUrl}}/api/telemetry/id/{{telemetryId}}',
              host: ['{{baseUrl}}'],
              path: ['api', 'telemetry', 'id', '{{telemetryId}}']
            },
            description: 'Attempts to update telemetry with invalid speed to verify validation handling.'
          }
        }
      ]
    },
    {
      name: 'Error Handling',
      item: [
        {
          name: 'Invalid telemetry ID format',
          event: [
            {
              listen: 'test',
              script: {
                type: 'text/javascript',
                exec: [
                  'const json = pm.response.json();',
                  "pm.test('Status code is 400', function () { pm.response.to.have.status(400); });",
                  "pm.test('success is false', function () { pm.expect(json.success).to.eql(false); });",
                  "pm.test('Invalid ID error is returned', function () { pm.expect(json.message).to.eql('Invalid telemetry ID'); });",
                  "pm.test('Response time is less than 1000ms', function () { pm.expect(pm.response.responseTime).to.be.below(1000); });"
                ]
              }
            }
          ],
          request: {
            method: 'GET',
            header: [],
            url: {
              raw: '{{baseUrl}}/api/telemetry/id/12345',
              host: ['{{baseUrl}}'],
              path: ['api', 'telemetry', 'id', '12345']
            },
            description: 'Checks that invalid MongoDB ID formats are rejected with a 400 error.'
          }
        },
        {
          name: 'Nonexistent vehicle telemetry',
          event: [
            {
              listen: 'test',
              script: {
                type: 'text/javascript',
                exec: [
                  'const json = pm.response.json();',
                  "pm.test('Status code is 404', function () { pm.response.to.have.status(404); });",
                  "pm.test('success is false', function () { pm.expect(json.success).to.eql(false); });",
                  "pm.test('Vehicle not found message is returned', function () { pm.expect(json.message).to.eql('Vehicle not found'); });",
                  "pm.test('Response time is less than 1000ms', function () { pm.expect(pm.response.responseTime).to.be.below(1000); });"
                ]
              }
            }
          ],
          request: {
            method: 'GET',
            header: [],
            url: {
              raw: '{{baseUrl}}/api/telemetry/vehicle/UNKNOWN_VEHICLE',
              host: ['{{baseUrl}}'],
              path: ['api', 'telemetry', 'vehicle', 'UNKNOWN_VEHICLE']
            },
            description: 'Checks that unknown vehicles return a 404 error.'
          }
        }
      ]
    }
  ]
};

fs.writeFileSync('postman_collection.json', JSON.stringify(collection, null, 2));
console.log('done');
