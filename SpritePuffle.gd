class_name SpritePuffle
extends Node2D

## A self-contained Sprite Hollow Puffle.
##
## Drop this script on a Node2D and it builds Body, Tail, Eyes, Mouth,
## AnimationPlayer, GPUParticles2D and Area2D. The shared 1024 x 1024 atlas is
## sliced into SpriteFrames at runtime, so every Puffle uses the same textures.
##
## The atlas body includes the face, so the optional eye/mouth layers are hidden
## by default. Set `show_face_layers` before _ready if you want the overlay
## plates from rows 14-15.

signal stats_changed
signal action_started(action: StringName)
signal leveled_up(new_level: int)
signal evolved(new_breed: String)
signal collection_changed
signal renamed(new_name: String)

enum Breed {
	COMMON,
	BLOSSOM,
	FROST,
	SUNBEAM,
	FOREST,
	BUBBLE,
	MOONMIST,
	STORM,
	DREAM,
	RAINBOW,
	CELESTIAL,
	TEMPEST,
	VERDANT,
}

const SAVE_PATH := "user://puffles.json"
const SAVE_VERSION := 1
const ATLAS_PATH := "res://assets/lumi/art/puffle-master-sheet-64.png"
const ATLAS_COLUMNS := 16
const CELL_SIZE := 64
const MAX_LEVEL := 100

const BREED_KEYS: Array[String] = [
	"common", "blossom", "frost", "sunbeam", "forest", "bubble",
	"moonmist", "storm", "dream", "rainbow", "celestial", "tempest", "verdant",
]

const SPECIES_KEYS: Array[String] = [
	"common", "blossom", "frost", "sunbeam", "forest", "bubble",
	"moonmist", "storm", "dream", "rainbow", "celestial",
]

const BREED_DISPLAY: Dictionary = {
	"common": "Common Puffle",
	"blossom": "Blossom Puffle",
	"frost": "Frost Puffle",
	"sunbeam": "Sunbeam Puffle",
	"forest": "Forest Puffle",
	"bubble": "Bubble Puffle",
	"moonmist": "Moonmist Puffle",
	"storm": "Storm Puffle",
	"dream": "Dream Puffle",
	"rainbow": "Rainbow Puffle",
	"celestial": "Celestial Puffle",
	"tempest": "Tempest Puffle",
	"verdant": "Verdant Puffle",
}

const BREED_PALETTES: Dictionary = {
	"common": {
		"body": "#FFF3DC", "secondary": "#CDEEDD", "belly": "#FFFDF5",
		"iris": "#5CBFA0", "eyeShadow": "#2F6E5A", "accent": "#8FD8C0",
	},
	"blossom": {
		"body": "#FFC2DE", "secondary": "#FFF0F6", "belly": "#FFFFFF",
		"iris": "#E86AA6", "eyeShadow": "#8C2B5F", "accent": "#F78FBF",
	},
	"frost": {
		"body": "#E8F8FF", "secondary": "#FFFFFF", "belly": "#FFFFFF",
		"iris": "#5CC8F5", "eyeShadow": "#2F6E9B", "accent": "#9FDDF5",
	},
	"sunbeam": {
		"body": "#FFE9B8", "secondary": "#FFF6D8", "belly": "#FFFDF0",
		"iris": "#E89A18", "eyeShadow": "#8A5A00", "accent": "#FFC44D",
	},
	"forest": {
		"body": "#CDE8C0", "secondary": "#EAF7DF", "belly": "#F7FFF1",
		"iris": "#4C8A3F", "eyeShadow": "#2F5C2A", "accent": "#7FB36A",
	},
	"bubble": {
		"body": "#BDEFFF", "secondary": "#E8FBFF", "belly": "#F4FDFF",
		"iris": "#3FAED0", "eyeShadow": "#2F7A96", "accent": "#8CDFF5",
	},
	"moonmist": {
		"body": "#E6E4F5", "secondary": "#C9B8F0", "belly": "#F8F6FF",
		"iris": "#9B7BE0", "eyeShadow": "#5A3F8C", "accent": "#B8A0E8",
	},
	"storm": {
		"body": "#6B7182", "secondary": "#9AA3B8", "belly": "#C8D0E0",
		"iris": "#4FC8FF", "eyeShadow": "#2E3442", "accent": "#5C6B85",
	},
	"dream": {
		"body": "#E8D6FF", "secondary": "#C9B8F0", "belly": "#FFF0FF",
		"iris": "#D8A8FF", "eyeShadow": "#5A3E8C", "accent": "#B8A0E8",
	},
	"rainbow": {
		"body": "#FFF7FF", "secondary": "#FFD1F0", "belly": "#FFFFFF",
		"iris": "#8CFFF2", "eyeShadow": "#6B4A8C", "accent": "#B18CFF",
	},
	"celestial": {
		"body": "#FFE9A8", "secondary": "#FFF6D8", "belly": "#FFFDF0",
		"iris": "#FFD166", "eyeShadow": "#8A6A1E", "accent": "#FFC94D",
	},
	"tempest": {
		"body": "#4A5568", "secondary": "#8FA3C8", "belly": "#D8E2F0",
		"iris": "#6EE7FF", "eyeShadow": "#1F2A3A", "accent": "#6EE7FF",
	},
	"verdant": {
		"body": "#9BD67E", "secondary": "#D6F5B8", "belly": "#F2FFE6",
		"iris": "#3F8F4A", "eyeShadow": "#1F4A2A", "accent": "#8FE06A",
	},
}

const BREED_FX: Dictionary = {
	"common": "sparkle",
	"blossom": "petal",
	"frost": "snow",
	"sunbeam": "sun",
	"forest": "leaf",
	"bubble": "bubble",
	"moonmist": "moon",
	"storm": "lightning",
	"dream": "star",
	"rainbow": "rainbow",
	"celestial": "constellation",
	"tempest": "lightning",
	"verdant": "leaf",
}

const COSMETICS: Array[String] = ["none", "flowercrown", "scarf", "bow", "halo", "starclip"]

const EVOLUTION_LEVELS: Array[int] = [10, 25, 50]
const EVOLUTION_PATHS: Dictionary = {
	"cloud": ["common", "blossom", "dream", "celestial"],
	"weather": ["common", "frost", "storm", "tempest"],
	"nature": ["common", "forest", "verdant"],
}

@export var breed: Breed = Breed.COMMON
@export var nickname: String = ""
@export var puffle_id: String = ""
@export var level: int = 1
@export var bond: float = 0.0
@export var happiness: float = 100.0
@export var energy: float = 100.0
@export var favorite: bool = false
@export var shiny: bool = false
@export var cosmetic: String = "none"
@export var created_at: int = 0
@export var autosave_enabled: bool = true
@export var needs_decay_enabled: bool = true
@export_range(0.0, 1.0, 0.01) var shiny_chance: float = 0.02
@export var atlas_texture: Texture2D
@export var show_face_layers: bool = false

var body: AnimatedSprite2D
var tail: AnimatedSprite2D
var eyes: AnimatedSprite2D
var mouth: AnimatedSprite2D
var particles: GPUParticles2D
var area: Area2D
var animation_player: AnimationPlayer

var _action_token: int = 0
var _asleep: bool = false
var _decay_clock: float = 0.0

static var _body_frames: SpriteFrames
static var _tail_frames: SpriteFrames
static var _eye_frames: SpriteFrames
static var _mouth_frames: SpriteFrames
static var _fx_textures: Dictionary = {}


func _ready() -> void:
	_ensure_nodes()
	_ensure_atlas()
	_assign_shared_frames()
	_ensure_particles()
	_ensure_area()
	_ensure_animation_player()
	if puffle_id.is_empty():
		puffle_id = _new_id()
	if created_at <= 0:
		created_at = int(Time.get_unix_time_from_system())
	var existed := load_puffle()
	if nickname.is_empty():
		nickname = breed_name(breed)
	if not existed and shiny_chance > 0.0:
		shiny = randf() < shiny_chance
		save_puffle()
	_apply_breed_visuals()
	_return_to_idle()
	set_process(true)


func _process(delta: float) -> void:
	if not needs_decay_enabled:
		return
	if _asleep:
		energy = minf(100.0, energy + 1.2 * delta)
		if energy >= 100.0:
			wake()
	else:
		energy = maxf(0.0, energy - 0.02 * delta)
		happiness = maxf(0.0, happiness - 0.01 * delta)
	_decay_clock += delta
	if _decay_clock >= 1.0:
		_decay_clock = 0.0
		stats_changed.emit()


func _ensure_nodes() -> void:
	body = get_node_or_null("Body") as AnimatedSprite2D
	if body == null:
		body = AnimatedSprite2D.new()
		body.name = "Body"
		add_child(body)
	tail = get_node_or_null("Tail") as AnimatedSprite2D
	if tail == null:
		tail = AnimatedSprite2D.new()
		tail.name = "Tail"
		add_child(tail)
	eyes = get_node_or_null("Eyes") as AnimatedSprite2D
	if eyes == null:
		eyes = AnimatedSprite2D.new()
		eyes.name = "Eyes"
		add_child(eyes)
	mouth = get_node_or_null("Mouth") as AnimatedSprite2D
	if mouth == null:
		mouth = AnimatedSprite2D.new()
		mouth.name = "Mouth"
		add_child(mouth)
	for sprite in [body, tail, eyes, mouth]:
		sprite.centered = true
		sprite.offset = Vector2.ZERO
	body.z_index = 0
	tail.z_index = -1
	eyes.z_index = 1
	mouth.z_index = 2
	eyes.visible = show_face_layers
	mouth.visible = show_face_layers


func _ensure_atlas() -> void:
	if atlas_texture == null and ResourceLoader.exists(ATLAS_PATH):
		atlas_texture = load(ATLAS_PATH) as Texture2D
	if atlas_texture == null:
		push_error("SpritePuffle: assign atlas_texture or add " + ATLAS_PATH)


func _assign_shared_frames() -> void:
	if atlas_texture == null:
		return
	if _body_frames == null:
		_body_frames = _build_body_frames(atlas_texture)
	if _tail_frames == null:
		_tail_frames = _build_tail_frames(atlas_texture)
	if _eye_frames == null:
		_eye_frames = _build_eye_frames(atlas_texture)
	if _mouth_frames == null:
		_mouth_frames = _build_mouth_frames(atlas_texture)
	body.sprite_frames = _body_frames
	tail.sprite_frames = _tail_frames
	eyes.sprite_frames = _eye_frames
	mouth.sprite_frames = _mouth_frames


func _ensure_particles() -> void:
	particles = get_node_or_null("GPUParticles2D") as GPUParticles2D
	if particles == null:
		particles = GPUParticles2D.new()
		particles.name = "GPUParticles2D"
		add_child(particles)
	particles.position = Vector2(0, -30)
	particles.z_index = -2
	particles.amount = 16
	particles.lifetime = 1.5
	particles.one_shot = false
	particles.explosiveness = 0.0
	particles.preprocess = 1.0
	particles.emitting = true
	var material := ParticleProcessMaterial.new()
	material.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_SPHERE
	material.emission_sphere_radius = 24.0
	material.direction = Vector3(0, -1, 0)
	material.spread = 180.0
	material.initial_velocity_min = 4.0
	material.initial_velocity_max = 14.0
	material.gravity = Vector3(0, -4, 0)
	material.scale_min = 0.35
	material.scale_max = 1.0
	particles.process_material = material
	particles.texture = _fx_texture("sparkle")


func _ensure_area() -> void:
	area = get_node_or_null("Area2D") as Area2D
	if area == null:
		area = Area2D.new()
		area.name = "Area2D"
		add_child(area)
	area.input_pickable = true
	var shape_node := area.get_node_or_null("CollisionShape2D") as CollisionShape2D
	if shape_node == null:
		shape_node = CollisionShape2D.new()
		shape_node.name = "CollisionShape2D"
		area.add_child(shape_node)
	var circle := CircleShape2D.new()
	circle.radius = 30.0
	shape_node.shape = circle
	if not area.input_event.is_connected(_on_area_input_event):
		area.input_event.connect(_on_area_input_event)


func _ensure_animation_player() -> void:
	animation_player = get_node_or_null("AnimationPlayer") as AnimationPlayer
	if animation_player == null:
		animation_player = AnimationPlayer.new()
		animation_player.name = "AnimationPlayer"
		add_child(animation_player)


func _on_area_input_event(_viewport: Node, event: InputEvent, _shape_idx: int) -> void:
	if event is InputEventMouseButton:
		var mouse := event as InputEventMouseButton
		if mouse.pressed and mouse.button_index == MOUSE_BUTTON_LEFT:
			pet()
	elif event is InputEventScreenTouch:
		var touch := event as InputEventScreenTouch
		if touch.pressed:
			pet()


# ---------------------------------------------------------------- interactions

func pet() -> void:
	if _asleep:
		wake()
	_adjust(3.0, 6.0, -1.0)
	_play_action(&"pet", &"eye_happy", &"mouth_smile", &"tail_bounce", 1.6)
	_emit_burst()
	_autosave()


func belly_rub() -> void:
	if _asleep:
		wake()
	_adjust(4.0, 8.0, -2.0)
	_play_action(&"belly_rub", &"eye_happy", &"mouth_laugh", &"tail_bounce", 1.6)
	_emit_burst()
	_autosave()


func feed() -> void:
	if _asleep:
		wake()
	_adjust(2.0, 5.0, 18.0)
	_play_action(&"feed", &"eye_open", &"mouth_nom", &"tail_center", 1.6)
	_emit_burst()
	_autosave()


func play() -> void:
	if _asleep:
		wake()
	if energy < 10.0:
		show_mood("sad")
		return
	_adjust(3.0, 10.0, -12.0)
	_play_action(&"play", &"eye_star", &"mouth_laugh", &"tail_bounce", 16.0 / 12.0)
	_emit_burst()
	_autosave()


func greet() -> void:
	if _asleep:
		wake()
	_adjust(1.0, 3.0, 0.0)
	_play_action(&"greeting", &"eye_happy", &"mouth_smile", &"tail_bounce", 1.6)
	_emit_burst()


func sleep() -> void:
	_action_token += 1
	_asleep = true
	if body:
		body.play(&"sleep")
	_set_face(&"eye_sleepy", &"mouth_sleep")
	if tail:
		tail.play(&"tail_center")
	if particles:
		particles.emitting = false
	action_started.emit(&"sleep")


func wake() -> void:
	if not _asleep:
		return
	_asleep = false
	_return_to_idle()


func level_up() -> void:
	if level >= MAX_LEVEL:
		return
	level += 1
	bond = clampf(bond + 5.0, 0.0, 100.0)
	happiness = 100.0
	energy = 100.0
	_advance_evolution()
	_play_action(&"levelup", &"eye_star", &"mouth_laugh", &"tail_bounce", 1.6)
	_emit_burst()
	leveled_up.emit(level)
	_autosave()


func fluff_overload() -> void:
	if _asleep:
		wake()
	_adjust(8.0, 12.0, -20.0)
	_play_action(&"fluff_overload", &"eye_surprised", &"mouth_gasp", &"tail_bounce", 1.6)
	_emit_burst()
	if tail:
		var tween := create_tween()
		tween.tween_property(tail, "scale", Vector2(1.18, 1.12), 0.18)
		tween.tween_property(tail, "scale", Vector2.ONE, 0.45)
	_autosave()


func show_mood(mood: String) -> void:
	match mood.to_lower():
		"sad":
			_hold_pose(&"sad", &"eye_sad", &"mouth_sad", &"tail_center")
		"lonely":
			_hold_pose(&"sad", &"eye_sad", &"mouth_sad", &"tail_center")
		"excited":
			_hold_pose(&"excited", &"eye_star", &"mouth_laugh", &"tail_bounce")
		"surprised":
			_hold_pose(&"surprised", &"eye_surprised", &"mouth_gasp", &"tail_center")
		"sleepy":
			sleep()
		_:
			_return_to_idle()


func pose_cute() -> void:
	_hold_pose(&"pose_cute", &"eye_happy", &"mouth_smile", &"tail_bounce")


func pose_hero() -> void:
	_hold_pose(&"pose_hero", &"eye_open", &"mouth_smile", &"tail_center")


func pose_sleepy() -> void:
	_hold_pose(&"pose_sleepy", &"eye_sleepy", &"mouth_sleep", &"tail_center")


func pose_legendary() -> void:
	_hold_pose(&"pose_legendary", &"eye_star", &"mouth_laugh", &"tail_bounce")


func photo_pose(pose_name: String) -> void:
	match pose_name.to_lower():
		"cute":
			pose_cute()
		"hero":
			pose_hero()
		"sleepy":
			pose_sleepy()
		"legendary":
			pose_legendary()
		_:
			_return_to_idle()


func end_pose() -> void:
	_return_to_idle()


func rename_puffle(new_name: String) -> bool:
	var cleaned := new_name.strip_edges()
	if cleaned.is_empty():
		return false
	nickname = cleaned.left(24)
	renamed.emit(nickname)
	stats_changed.emit()
	_autosave()
	return true


func set_favorite(value: bool) -> void:
	favorite = value
	stats_changed.emit()
	_autosave()


func set_shiny(value: bool) -> void:
	shiny = value
	_apply_breed_visuals()
	_autosave()


func set_breed(value: Breed) -> void:
	breed = value
	_apply_breed_visuals()
	stats_changed.emit()
	_autosave()


func equip_cosmetic(cosmetic_id: String) -> bool:
	if not COSMETICS.has(cosmetic_id):
		push_warning("SpritePuffle: unknown cosmetic " + cosmetic_id)
		return false
	cosmetic = cosmetic_id
	_autosave()
	return true


# ---------------------------------------------------------------- visuals

func _adjust(bond_delta: float, happiness_delta: float, energy_delta: float) -> void:
	bond = clampf(bond + bond_delta, 0.0, 100.0)
	happiness = clampf(happiness + happiness_delta, 0.0, 100.0)
	energy = clampf(energy + energy_delta, 0.0, 100.0)
	stats_changed.emit()


func _play_action(
	anim: StringName,
	eye_anim: StringName,
	mouth_anim: StringName,
	tail_anim: StringName,
	seconds: float
) -> void:
	_action_token += 1
	var token := _action_token
	_asleep = false
	if body:
		body.play(anim)
	_set_face(eye_anim, mouth_anim)
	if tail:
		tail.play(tail_anim)
	if particles:
		particles.emitting = true
	action_started.emit(anim)
	await get_tree().create_timer(seconds).timeout
	if token != _action_token:
		return
	_return_to_idle()


func _hold_pose(
	anim: StringName,
	eye_anim: StringName,
	mouth_anim: StringName,
	tail_anim: StringName
) -> void:
	_action_token += 1
	_asleep = false
	if body:
		body.play(anim)
	_set_face(eye_anim, mouth_anim)
	if tail:
		tail.play(tail_anim)
	if particles:
		particles.emitting = true
	action_started.emit(anim)


func _return_to_idle() -> void:
	_asleep = false
	if body:
		body.play(&"idle")
	_set_face(&"eye_open", &"mouth_smile")
	if tail:
		tail.play(&"tail_center")
	if particles:
		particles.emitting = true


func _set_face(eye_anim: StringName, mouth_anim: StringName) -> void:
	if eyes and eyes.sprite_frames and eyes.sprite_frames.has_animation(eye_anim):
		eyes.play(eye_anim)
	if mouth and mouth.sprite_frames and mouth.sprite_frames.has_animation(mouth_anim):
		mouth.play(mouth_anim)


func _emit_burst() -> void:
	if particles:
		particles.restart()
		particles.emitting = true


func _apply_breed_visuals() -> void:
	if body == null:
		return
	var key := breed_key(breed)
	var palette: Dictionary = BREED_PALETTES.get(key, BREED_PALETTES["common"]) as Dictionary
	var tint := Color(String(palette.get("body", "#FFF3DC"))).lerp(Color.WHITE, 0.2)
	if shiny:
		tint = tint.lerp(Color(1.0, 0.92, 0.55), 0.45)
	body.modulate = tint
	if tail:
		tail.modulate = tint
	if eyes:
		eyes.modulate = Color.WHITE
	if mouth:
		mouth.modulate = Color.WHITE
	if particles:
		particles.texture = _fx_texture(String(BREED_FX.get(key, "sparkle")))
		particles.modulate = Color(String(palette.get("accent", "#8FD8C0")))


# ---------------------------------------------------------------- save system

func save_puffle() -> void:
	var data := get_save_data()
	_write_save(data)
	collection_changed.emit()


func load_puffle() -> bool:
	if puffle_id.is_empty():
		puffle_id = _new_id()
	var data := _read_save()
	var puffles: Array = data.get("puffles", [])
	for entry in puffles:
		if String(entry.get("id", "")) == puffle_id:
			_apply_dict(entry as Dictionary)
			if nickname.is_empty():
				nickname = breed_name(breed)
			_refresh_breed_counts(data)
			_recalculate(data)
			_write_save(data)
			return true
	_ensure_breed(data, breed_key(breed))
	if nickname.is_empty():
		nickname = breed_name(breed)
	if created_at <= 0:
		created_at = int(Time.get_unix_time_from_system())
	_merge_into(data)
	_refresh_breed_counts(data)
	_recalculate(data)
	_write_save(data)
	return false


func load_data() -> Dictionary:
	var data := _read_save()
	for entry in data.get("puffles", []):
		if String(entry.get("id", "")) == puffle_id:
			_apply_dict(entry as Dictionary)
			break
	return data


func load_collection() -> Array[Dictionary]:
	return read_collection()


func delete_puffle() -> void:
	var data := _read_save()
	var puffles: Array = data.get("puffles", [])
	for index in range(puffles.size() - 1, -1, -1):
		if String(puffles[index].get("id", "")) == puffle_id:
			puffles.remove_at(index)
	data["puffles"] = puffles
	_refresh_breed_counts(data)
	_recalculate(data)
	_write_save(data)
	collection_changed.emit()
	queue_free()


func get_save_data() -> Dictionary:
	var data := _read_save()
	_merge_into(data)
	_refresh_breed_counts(data)
	_recalculate(data)
	return data


func get_dex() -> Dictionary:
	var data := get_save_data()
	return {
		"stats": (data.get("stats", {}) as Dictionary).duplicate(true),
		"breeds": (data.get("breeds", {}) as Dictionary).duplicate(true),
		"breed_completion": get_breed_completion(),
	}


func get_breed_completion() -> float:
	return breed_completion_from(_read_save())


func _autosave() -> void:
	if autosave_enabled:
		save_puffle()


func _merge_into(data: Dictionary) -> void:
	var puffles: Array = data.get("puffles", [])
	var replaced := false
	for index in range(puffles.size()):
		if String(puffles[index].get("id", "")) == puffle_id:
			puffles[index] = _to_dict()
			replaced = true
			break
	if not replaced:
		puffles.append(_to_dict())
	data["puffles"] = puffles


func _to_dict() -> Dictionary:
	return {
		"id": puffle_id,
		"nickname": nickname if not nickname.is_empty() else breed_name(breed),
		"breed": breed_key(breed),
		"level": level,
		"bond": bond,
		"happiness": happiness,
		"energy": energy,
		"favorite": favorite,
		"shiny": shiny,
		"cosmetic": cosmetic,
		"created_at": created_at,
	}


func _apply_dict(data: Dictionary) -> void:
	puffle_id = String(data.get("id", puffle_id))
	nickname = String(data.get("nickname", nickname))
	breed = breed_from_key(String(data.get("breed", "common")))
	level = clampi(int(data.get("level", 1)), 1, MAX_LEVEL)
	bond = clampf(float(data.get("bond", 0.0)), 0.0, 100.0)
	happiness = clampf(float(data.get("happiness", 100.0)), 0.0, 100.0)
	energy = clampf(float(data.get("energy", 100.0)), 0.0, 100.0)
	favorite = bool(data.get("favorite", false))
	shiny = bool(data.get("shiny", false))
	cosmetic = String(data.get("cosmetic", "none"))
	created_at = int(data.get("created_at", created_at))


func _refresh_breed_counts(data: Dictionary) -> void:
	var breeds: Dictionary = data.get("breeds", {}) as Dictionary
	for key in breeds.keys():
		var entry: Dictionary = breeds[key] as Dictionary
		entry["owned"] = 0
		entry["seen"] = 0
		entry["shiny_found"] = 0
		breeds[key] = entry
	for entry in data.get("puffles", []):
		var key := String(entry.get("breed", "common"))
		if not breeds.has(key):
			breeds[key] = {"owned": 0, "seen": 0, "evolved": 0, "shiny_found": 0}
		var row: Dictionary = breeds[key] as Dictionary
		row["owned"] = int(row.get("owned", 0)) + 1
		row["seen"] = 1
		if bool(entry.get("shiny", false)):
			row["shiny_found"] = int(row.get("shiny_found", 0)) + 1
		breeds[key] = row
	data["breeds"] = breeds


func _recalculate(data: Dictionary) -> void:
	var puffles: Array = data.get("puffles", [])
	var fluff_score := 0
	var power := 0.0
	var shiny_found := 0
	var owned_breeds: Dictionary = {}
	for entry in puffles:
		fluff_score += int(entry.get("level", 1)) * 100
		fluff_score += int(entry.get("bond", 0)) * 5
		fluff_score += int(entry.get("happiness", 100))
		power += float(entry.get("level", 1)) * 10.0
		power += float(entry.get("bond", 0))
		if bool(entry.get("shiny", false)):
			shiny_found += 1
		owned_breeds[String(entry.get("breed", "common"))] = true
	var stats: Dictionary = data.get("stats", {}) as Dictionary
	stats["owned"] = puffles.size()
	stats["seen"] = owned_breeds.size()
	stats["shiny_found"] = shiny_found
	var breeds: Dictionary = data.get("breeds", {}) as Dictionary
	var evolved_count := 0
	for key in breeds.keys():
		var row: Dictionary = breeds[key] as Dictionary
		if int(row.get("evolved", 0)) > 0:
			evolved_count += 1
	stats["evolved"] = evolved_count
	data["stats"] = stats
	var player: Dictionary = data.get("player", {}) as Dictionary
	player["total_fluff_score"] = fluff_score
	player["collection_power"] = int(round(power))
	if favorite:
		player["favorite_puffle"] = puffle_id
	elif String(player.get("favorite_puffle", "")) == puffle_id:
		player["favorite_puffle"] = ""
	data["player"] = player


func _advance_evolution() -> void:
	var current_key := breed_key(breed)
	var family := _evolution_family(current_key)
	if family.is_empty():
		return
	var path: Array = EVOLUTION_PATHS[family] as Array
	var index := path.find(current_key)
	if index < 0 or index >= path.size() - 1:
		return
	var threshold_index := mini(index, EVOLUTION_LEVELS.size() - 1)
	if level < int(EVOLUTION_LEVELS[threshold_index]):
		return
	var next_key := String(path[index + 1])
	breed = breed_from_key(next_key)
	_apply_breed_visuals()
	_mark_evolved(next_key)
	evolved.emit(next_key)


func _mark_evolved(key: String) -> void:
	var data := _read_save()
	_merge_into(data)
	_ensure_breed(data, key)
	var breeds: Dictionary = data.get("breeds", {}) as Dictionary
	var entry: Dictionary = breeds[key] as Dictionary
	entry["evolved"] = 1
	breeds[key] = entry
	data["breeds"] = breeds
	_refresh_breed_counts(data)
	_recalculate(data)
	_write_save(data)


func _evolution_family(key: String) -> String:
	if (EVOLUTION_PATHS["cloud"] as Array).has(key):
		return "cloud"
	if (EVOLUTION_PATHS["weather"] as Array).has(key):
		return "weather"
	if (EVOLUTION_PATHS["nature"] as Array).has(key):
		return "nature"
	return ""


# ---------------------------------------------------------------- static data

static func read_data() -> Dictionary:
	return _read_save()


static func read_collection() -> Array[Dictionary]:
	var result: Array[Dictionary] = []
	for entry in _read_save().get("puffles", []):
		result.append(entry as Dictionary)
	return result


static func breed_completion_from(data: Dictionary) -> float:
	var owned: Dictionary = {}
	for entry in data.get("puffles", []):
		owned[String(entry.get("breed", "common"))] = true
	var found := 0
	for key in SPECIES_KEYS:
		if owned.has(key):
			found += 1
	return float(found) / float(SPECIES_KEYS.size())


static func filter_collection(puffles: Array[Dictionary], options: Dictionary = {}) -> Array[Dictionary]:
	var result: Array[Dictionary] = []
	var favorites_only := bool(options.get("favorites_only", false))
	var shiny_only := bool(options.get("shiny_only", false))
	var breed_filter := String(options.get("breed", ""))
	var cosmetic_filter := String(options.get("cosmetic", ""))
	var query := String(options.get("search", "")).strip_edges().to_lower()
	for entry in puffles:
		if favorites_only and not bool(entry.get("favorite", false)):
			continue
		if shiny_only and not bool(entry.get("shiny", false)):
			continue
		if not breed_filter.is_empty() and String(entry.get("breed", "")) != breed_filter:
			continue
		if not cosmetic_filter.is_empty() and String(entry.get("cosmetic", "")) != cosmetic_filter:
			continue
		if not query.is_empty():
			var label := (String(entry.get("nickname", "")) + " " + String(entry.get("breed", ""))).to_lower()
			if not label.contains(query):
				continue
		result.append(entry)
	return result


static func sort_collection(puffles: Array[Dictionary], mode: String = "recent", descending: bool = true) -> Array[Dictionary]:
	var result: Array[Dictionary] = []
	for entry in puffles:
		result.append(entry)
	match mode:
		"nickname":
			result.sort_custom(func(a, b):
				var cmp := String(a.get("nickname", "")).nocasecmp_to(String(b.get("nickname", "")))
				return cmp > 0 if descending else cmp < 0
			)
		"breed":
			result.sort_custom(func(a, b):
				var cmp := String(a.get("breed", "")).nocasecmp_to(String(b.get("breed", "")))
				return cmp > 0 if descending else cmp < 0
			)
		"level":
			result.sort_custom(func(a, b):
				var av := float(a.get("level", 1))
				var bv := float(b.get("level", 1))
				return av > bv if descending else av < bv
			)
		"bond":
			result.sort_custom(func(a, b):
				var av := float(a.get("bond", 0))
				var bv := float(b.get("bond", 0))
				return av > bv if descending else av < bv
			)
		"happiness":
			result.sort_custom(func(a, b):
				var av := float(a.get("happiness", 0))
				var bv := float(b.get("happiness", 0))
				return av > bv if descending else av < bv
			)
		_:
			result.sort_custom(func(a, b):
				var av := int(a.get("created_at", 0))
				var bv := int(b.get("created_at", 0))
				return av > bv if descending else av < bv
			)
	return result


static func search_collection(puffles: Array[Dictionary], query: String) -> Array[Dictionary]:
	return filter_collection(puffles, {"search": query})


static func breed_filter(puffles: Array[Dictionary], key: String) -> Array[Dictionary]:
	return filter_collection(puffles, {"breed": key})


static func breed_key(value: Breed) -> String:
	var index := int(value)
	return BREED_KEYS[index] if index >= 0 and index < BREED_KEYS.size() else "common"


static func breed_name(value: Breed) -> String:
	return String(BREED_DISPLAY.get(breed_key(value), "Common Puffle"))


static func breed_from_key(key: String) -> Breed:
	match key:
		"blossom":
			return Breed.BLOSSOM
		"frost":
			return Breed.FROST
		"sunbeam":
			return Breed.SUNBEAM
		"forest":
			return Breed.FOREST
		"bubble":
			return Breed.BUBBLE
		"moonmist":
			return Breed.MOONMIST
		"storm":
			return Breed.STORM
		"dream":
			return Breed.DREAM
		"rainbow":
			return Breed.RAINBOW
		"celestial":
			return Breed.CELESTIAL
		"tempest":
			return Breed.TEMPEST
		"verdant":
			return Breed.VERDANT
		_:
			return Breed.COMMON


static func _empty_save() -> Dictionary:
	return {
		"version": SAVE_VERSION,
		"player": {
			"total_fluff_score": 0,
			"collection_power": 0,
			"favorite_puffle": "",
		},
		"stats": {
			"owned": 0,
			"seen": 0,
			"evolved": 0,
			"shiny_found": 0,
		},
		"breeds": {},
		"puffles": [],
	}


static func _read_save() -> Dictionary:
	var data := _empty_save()
	if not FileAccess.file_exists(SAVE_PATH):
		return data
	var file := FileAccess.open(SAVE_PATH, FileAccess.READ)
	if file == null:
		return data
	var text := file.get_as_text()
	file.close()
	var parsed: Variant = JSON.parse_string(text)
	if typeof(parsed) != TYPE_DICTIONARY:
		push_error("SpritePuffle: invalid save JSON at " + SAVE_PATH)
		return data
	data = parsed as Dictionary
	var base := _empty_save()
	for key in base.keys():
		if not data.has(key):
			data[key] = base[key]
	var player: Dictionary = {}
	if typeof(data["player"]) == TYPE_DICTIONARY:
		player = data["player"] as Dictionary
	for key in (base["player"] as Dictionary).keys():
		if not player.has(key):
			player[key] = base["player"][key]
	data["player"] = player
	var stats: Dictionary = {}
	if typeof(data["stats"]) == TYPE_DICTIONARY:
		stats = data["stats"] as Dictionary
	for key in (base["stats"] as Dictionary).keys():
		if not stats.has(key):
			stats[key] = base["stats"][key]
	data["stats"] = stats
	if typeof(data["breeds"]) != TYPE_DICTIONARY:
		data["breeds"] = {}
	if typeof(data["puffles"]) != TYPE_ARRAY:
		data["puffles"] = []
	return data


static func _write_save(data: Dictionary) -> void:
	var file := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
	if file == null:
		push_error("SpritePuffle: cannot write " + SAVE_PATH)
		return
	file.store_string(JSON.stringify(data, "\t"))
	file.close()


static func _ensure_breed(data: Dictionary, key: String) -> void:
	var breeds: Dictionary = data.get("breeds", {}) as Dictionary
	if not breeds.has(key):
		breeds[key] = {"owned": 0, "seen": 0, "evolved": 0, "shiny_found": 0}
	data["breeds"] = breeds


static func _new_id() -> String:
	var crypto := Crypto.new()
	return crypto.generate_random_bytes(12).hex_encode()


# ---------------------------------------------------------------- frame building

static func _cell_region(index: int) -> Rect2:
	var column := index % ATLAS_COLUMNS
	var row := int(index / ATLAS_COLUMNS)
	return Rect2(column * CELL_SIZE, row * CELL_SIZE, CELL_SIZE, CELL_SIZE)


static func _add_clip(
	frames: SpriteFrames,
	anim: StringName,
	start: int,
	count: int,
	fps: float,
	loop: bool,
	atlas: Texture2D
) -> void:
	if frames.has_animation(anim):
		frames.remove_animation(anim)
	frames.add_animation(anim)
	frames.set_animation_speed(anim, fps)
	frames.set_animation_loop(anim, loop)
	for offset in range(count):
		var texture := AtlasTexture.new()
		texture.atlas = atlas
		texture.region = _cell_region(start + offset)
		texture.filter_clip = true
		frames.add_frame(anim, texture, 1.0)


static func _add_single(frames: SpriteFrames, anim: StringName, index: int, atlas: Texture2D) -> void:
	if frames.has_animation(anim):
		frames.remove_animation(anim)
	frames.add_animation(anim)
	frames.set_animation_speed(anim, 1.0)
	frames.set_animation_loop(anim, false)
	var texture := AtlasTexture.new()
	texture.atlas = atlas
	texture.region = _cell_region(index)
	texture.filter_clip = true
	frames.add_frame(anim, texture, 1.0)


static func _build_body_frames(atlas: Texture2D) -> SpriteFrames:
	var frames := SpriteFrames.new()
	frames.remove_animation(&"default")
	_add_clip(frames, &"idle", 0, 8, 10.0, true, atlas)
	_add_clip(frames, &"blink", 8, 4, 10.0, false, atlas)
	_add_clip(frames, &"look_around", 12, 4, 5.0, true, atlas)
	_add_clip(frames, &"pet", 16, 16, 10.0, false, atlas)
	_add_clip(frames, &"belly_rub", 32, 16, 10.0, false, atlas)
	_add_clip(frames, &"feed", 48, 16, 10.0, false, atlas)
	_add_clip(frames, &"walk", 64, 4, 10.0, true, atlas)
	_add_clip(frames, &"run", 68, 4, 16.0, true, atlas)
	_add_clip(frames, &"jump", 72, 4, 10.0, false, atlas)
	_add_clip(frames, &"land", 76, 4, 10.0, false, atlas)
	_add_clip(frames, &"play", 80, 16, 12.0, false, atlas)
	_add_clip(frames, &"sleep", 96, 16, 4.0, true, atlas)
	_add_clip(frames, &"greeting", 112, 16, 10.0, false, atlas)
	_add_clip(frames, &"sad", 128, 4, 4.0, true, atlas)
	_add_clip(frames, &"excited", 136, 4, 8.0, true, atlas)
	_add_clip(frames, &"levelup", 144, 16, 10.0, false, atlas)
	_add_clip(frames, &"fluff_overload", 160, 16, 10.0, false, atlas)
	_add_clip(frames, &"pose_cute", 176, 4, 4.0, true, atlas)
	_add_clip(frames, &"pose_hero", 180, 4, 4.0, true, atlas)
	_add_clip(frames, &"pose_sleepy", 184, 4, 4.0, true, atlas)
	_add_clip(frames, &"pose_legendary", 188, 4, 4.0, true, atlas)
	return frames


static func _build_tail_frames(atlas: Texture2D) -> SpriteFrames:
	var frames := SpriteFrames.new()
	frames.remove_animation(&"default")
	_add_clip(frames, &"tail_center", 192, 4, 8.0, true, atlas)
	_add_clip(frames, &"tail_left", 196, 4, 8.0, true, atlas)
	_add_clip(frames, &"tail_right", 200, 4, 8.0, true, atlas)
	_add_clip(frames, &"tail_bounce", 204, 4, 8.0, true, atlas)
	return frames


static func _build_eye_frames(atlas: Texture2D) -> SpriteFrames:
	var frames := SpriteFrames.new()
	frames.remove_animation(&"default")
	_add_single(frames, &"eye_open", 208, atlas)
	_add_single(frames, &"eye_half", 209, atlas)
	_add_single(frames, &"eye_closed", 210, atlas)
	_add_single(frames, &"eye_happy", 211, atlas)
	_add_single(frames, &"eye_star", 212, atlas)
	_add_single(frames, &"eye_sleepy", 213, atlas)
	_add_single(frames, &"eye_sad", 214, atlas)
	_add_single(frames, &"eye_surprised", 215, atlas)
	return frames


static func _build_mouth_frames(atlas: Texture2D) -> SpriteFrames:
	var frames := SpriteFrames.new()
	frames.remove_animation(&"default")
	_add_single(frames, &"mouth_smile", 216, atlas)
	_add_single(frames, &"mouth_open", 217, atlas)
	_add_single(frames, &"mouth_laugh", 218, atlas)
	_add_single(frames, &"mouth_yawn", 219, atlas)
	_add_single(frames, &"mouth_nom", 220, atlas)
	_add_single(frames, &"mouth_sleep", 221, atlas)
	_add_single(frames, &"mouth_sad", 222, atlas)
	_add_single(frames, &"mouth_gasp", 223, atlas)
	return frames


# ---------------------------------------------------------------- particle art

static func _fx_texture(kind: String) -> Texture2D:
	if _fx_textures.has(kind):
		return _fx_textures[kind] as Texture2D
	var image := Image.create(16, 16, false, Image.FORMAT_RGBA8)
	image.fill(Color(0, 0, 0, 0))
	var white := Color(1, 1, 1, 1)
	match kind:
		"heart":
			_fx_disc(image, 5, 6, 3, Color(1, 0.48, 0.68, 1))
			_fx_disc(image, 10, 6, 3, Color(1, 0.48, 0.68, 1))
			_fx_line(image, 3, 8, 8, 13, Color(1, 0.48, 0.68, 1))
			_fx_line(image, 12, 8, 8, 13, Color(1, 0.48, 0.68, 1))
		"petal":
			_fx_disc(image, 8, 8, 5, Color(1, 0.66, 0.82, 1))
			_fx_disc(image, 8, 8, 2, Color(1, 1, 1, 0.9))
		"snow":
			for angle in range(0, 6):
				var radians := float(angle) * PI / 3.0
				_fx_line(image, 8, 8, 8 + int(cos(radians) * 6), 8 + int(sin(radians) * 6), Color(0.9, 0.98, 1, 1))
		"sun":
			_fx_disc(image, 8, 8, 4, Color(1, 0.82, 0.3, 1))
			for angle in range(0, 8):
				var radians := float(angle) * PI / 4.0
				_fx_line(image, 8 + int(cos(radians) * 5), 8 + int(sin(radians) * 5), 8 + int(cos(radians) * 7), 8 + int(sin(radians) * 7), Color(1, 0.9, 0.45, 1))
		"leaf":
			_fx_disc(image, 9, 8, 4, Color(0.55, 0.85, 0.45, 1))
			_fx_line(image, 4, 12, 11, 5, Color(0.3, 0.6, 0.3, 1))
		"bubble":
			_fx_disc(image, 8, 8, 6, Color(0.6, 0.9, 1, 0.7))
			_fx_disc(image, 8, 8, 4, Color(0, 0, 0, 0))
			_fx_disc(image, 6, 5, 1, white)
		"moon":
			_fx_disc(image, 8, 8, 6, Color(0.86, 0.82, 1, 1))
			_fx_disc(image, 11, 7, 5, Color(0, 0, 0, 0))
		"lightning":
			_fx_line(image, 9, 2, 5, 8, Color(0.55, 0.9, 1, 1))
			_fx_line(image, 5, 8, 9, 8, Color(0.55, 0.9, 1, 1))
			_fx_line(image, 9, 8, 6, 14, Color(0.55, 0.9, 1, 1))
		"star":
			_fx_line(image, 8, 2, 8, 14, Color(1, 0.96, 0.7, 1))
			_fx_line(image, 2, 8, 14, 8, Color(1, 0.96, 0.7, 1))
			_fx_line(image, 4, 4, 12, 12, Color(1, 0.96, 0.7, 0.85))
			_fx_line(image, 12, 4, 4, 12, Color(1, 0.96, 0.7, 0.85))
		"rainbow":
			for row in range(4):
				_fx_line(image, 2, 5 + row, 13, 5 + row, Color.from_hsv(float(row) / 6.0, 0.7, 1.0, 1.0))
		"constellation":
			_fx_disc(image, 3, 11, 1, white)
			_fx_disc(image, 7, 5, 1, white)
			_fx_disc(image, 12, 9, 1, white)
			_fx_disc(image, 14, 3, 1, white)
			_fx_line(image, 3, 11, 7, 5, Color(0.85, 0.9, 1, 0.75))
			_fx_line(image, 7, 5, 12, 9, Color(0.85, 0.9, 1, 0.75))
			_fx_line(image, 12, 9, 14, 3, Color(0.85, 0.9, 1, 0.75))
		"fluff":
			_fx_disc(image, 5, 9, 3, Color(1, 1, 1, 0.9))
			_fx_disc(image, 10, 8, 4, Color(1, 1, 1, 0.9))
			_fx_disc(image, 8, 12, 3, Color(1, 1, 1, 0.8))
		_:
			_fx_disc(image, 8, 8, 2, white)
			_fx_line(image, 8, 1, 8, 15, white)
			_fx_line(image, 1, 8, 15, 8, white)
			_fx_line(image, 3, 3, 13, 13, Color(1, 1, 1, 0.7))
			_fx_line(image, 13, 3, 3, 13, Color(1, 1, 1, 0.7))
	var texture := ImageTexture.create_from_image(image)
	_fx_textures[kind] = texture
	return texture


static func _fx_disc(image: Image, cx: int, cy: int, radius: int, color: Color) -> void:
	for y in range(cy - radius, cy + radius + 1):
		for x in range(cx - radius, cx + radius + 1):
			if x < 0 or x >= image.get_width() or y < 0 or y >= image.get_height():
				continue
			var dx := x - cx
			var dy := y - cy
			if dx * dx + dy * dy <= radius * radius:
				image.set_pixel(x, y, color)


static func _fx_line(image: Image, x0: int, y0: int, x1: int, y1: int, color: Color) -> void:
	var dx := absi(x1 - x0)
	var sx := 1 if x0 < x1 else -1
	var dy := -absi(y1 - y0)
	var sy := 1 if y0 < y1 else -1
	var error := dx + dy
	while true:
		if x0 >= 0 and x0 < image.get_width() and y0 >= 0 and y0 < image.get_height():
			image.set_pixel(x0, y0, color)
		if x0 == x1 and y0 == y1:
			break
		var doubled := 2 * error
		if doubled >= dy:
			error += dy
			x0 += sx
		if doubled <= dx:
			error += dx
			y0 += sy
