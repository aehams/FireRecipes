import { initializeApp } from "https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js";
import { getAuth, signOut, onAuthStateChanged } from "https://cdnjs.cloudflare.com/ajax/libs/firebase/11.1.0/firebase-auth.min.js";
import { getFirestore, collection, addDoc, getDocs,deleteDoc,doc} from "https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyBGl62uNqQ0ikgoWHiZPG7CXxXjWwQQgdM",
    authDomain: "kolo-boole.firebaseapp.com",
    projectId: "kolo-boole",
    storageBucket: "kolo-boole.firebasestorage.app",
    messagingSenderId: "444782066380",
    appId: "1:444782066380:web:fabaa42bd6940956e32069",
    measurementId: "G-GCLJ3N4SEM",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const firestore = getFirestore(app);

document.addEventListener('DOMContentLoaded',()=>{
    const signOutButton = document.querySelector('#sign-out');
    const createRecipeButton = document.querySelector('#create-recipe');
    const searchInput = document.querySelector('#search');
    const recipeList = document.querySelector('#recipe-list');

    onAuthStateChanged(auth,(user)=>{
        if(user){
            showRecipes();
            document.body.classList.remove('logged-out');
        }else{
            window.location.href = 'auth.html';
        }
    });

    signOutButton.addEventListener('click',()=>{
        signOut(auth);
    });

    function showRecipes(){
        const recipesRef = collection(firestore,'recipes');
        getDocs(recipesRef).then((snapshot)=>{
            recipeList.innerHTML = '';
            snapshot.forEach((doc)=>{
                const recipe = doc.data();
                const recipeElement = document.createElement('div');
                recipeElement.classList.add('recipe-item', 'card', 'p-3', 'mb-2');
                recipeElement.innerHTML=`
                <h3 class="card-title">${recipe.title}</h3>
                    <p class="card-text">${recipe.ingredients}</p>
                    <button class="btn btn-info view-recipe">show details</button>
                    <button class="btn btn-danger delete-recipe" data-id="${doc.id}">delete</button>
                `;
                recipeList.append(recipeElement);
            });

            const deleteButtons = document.querySelectorAll('.delete-recipe');
            deleteButtons.forEach((button)=>{
                button.addEventListener('click',()=>{
                    const recipeId = button.getAttribute('data-id');
                    deleteRecipe(recipeId);
                })
            });
        });
    }

    createRecipeButton.addEventListener('click',()=>{
        const title = prompt('Enter the recipe title');
        const ingredients = prompt('Enter components');
        const instructions = prompt('Enter instructions');

        if(title && ingredients && instructions){
            const user = auth.currentUser;
            const recipesRef = collection(firestore,'recipes');
            addDoc(recipesRef,{
                title: title,
                ingredients: ingredients,
                instructions: instructions,
                userId:user.uid,
            }).then(()=>{
                showRecipes();
            });
        }
    });

    searchInput.addEventListener('input', ()=>{
        const queryText = searchInput.value.toLowerCase();
        const recipes = document.querySelectorAll('.recipe-item');
        recipes.forEach((recipe)=>{
            const title = recipe.querySelector('h3').textContent.toLowerCase();
            recipe.style.display = title.includes(queryText) ? 'block' : 'none';
        });
    });

    function deleteRecipe(recipeId){
        const recipeRef = doc(firestore, 'recipes', recipeId);
        deleteDoc(recipeRef).then(()=>{
            showRecipes();
        });
    }
})