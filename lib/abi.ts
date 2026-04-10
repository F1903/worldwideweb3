export const countryRegistryAbi = [
  {
    "type": "function",
    "name": "submitCountry",
    "stateMutability": "nonpayable",
    "inputs": [{ "name": "country", "type": "bytes3" }],
    "outputs": []
  },
  {
    "type": "function",
    "name": "getAllCountries",
    "stateMutability": "view",
    "inputs": [],
    "outputs": [
      { "type": "bytes3[]" },
      { "type": "uint256[]" }
    ]
  },
  {
    "type": "event",
    "name": "CountrySubmitted",
    "inputs": [
      { "name": "user", "type": "address", "indexed": true },
      { "name": "country", "type": "bytes3", "indexed": true },
      { "name": "previousCountry", "type": "bytes3", "indexed": false }
    ]
  }
];