from fastapi import FastAPI

app = FastAPI()

@app.get('/')
def index():
    return {"new project":"Less goooooooooooooooooo"}

