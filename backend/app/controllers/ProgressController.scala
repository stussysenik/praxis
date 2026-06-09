package controllers

import javax.inject._
import play.api.mvc._
import play.api.libs.json.Json
import store.MemoryStore
import models._
import models.Domain._

@Singleton
class ProgressController @Inject() (cc: ControllerComponents, store: MemoryStore) extends AbstractController(cc) {
  def list = Action { Ok(Json.toJson(store.listProgress)) }
  def upsert = Action(parse.json) { req =>
    req.body.validate[Progress].fold(
      _ => BadRequest,
      p => { store.upsertProgress(p); Ok(Json.toJson(p)) },
    )
  }
}
