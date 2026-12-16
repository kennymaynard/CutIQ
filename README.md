# CutIQ
Competition ready nutrition

## USDA FoodData Central

Food search and meal-plan nutrition use an authenticated Firebase callable function. Before deploying, install the Functions dependencies and configure the USDA API key as a Firebase secret:

```sh
cd functions && npm install
firebase functions:secrets:set USDA_API_KEY
cd ..
firebase deploy --only functions,hosting
```

Enter the key at the Firebase prompt; do not commit it to the repository. The app searches USDA Foundation and SR Legacy foods and displays nutrient values per 100 g.
