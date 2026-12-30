using UnityEngine;
using UnityEngine.UI;

public class OpSoundManager : MonoBehaviour
{
    public Button[] bt;
    public Button[] selBt;

    public Slider bgmSld;
    public Slider sfxSld;

    public AudioClip clk;
    public AudioClip cancel;

    [HideInInspector] public AudioSource bgm;
    private AudioSource sfx1;
    private AudioSource sfx2;

    private void Start()
    {
        bgm = transform.GetChild(0).GetComponent<AudioSource>();
        sfx1 = transform.GetChild(1).GetComponent<AudioSource>();
        sfx2 = transform.GetChild(2).GetComponent<AudioSource>();

        bgm.volume = Setting.set.um.bgmVol;
        sfx1.volume = Setting.set.um.sfxVol;
        sfx2.volume = sfx1.volume;

        bgmSld.value = Setting.set.um.bgmVol;
        sfxSld.value = Setting.set.um.sfxVol;
    }

    public void SetBgmVol()
    {
        bgm.volume = bgmSld.value;
        Setting.set.um.bgmVol = bgm.volume;
    }

    public void SetSfxVol()
    {
        sfx1.volume = sfxSld.value;
        sfx2.volume = sfx1.volume;
        Setting.set.um.sfxVol = sfx1.volume;
    }

    public void SaveUserSet(bool b)
    {
        if (b)
            PlayClk();

        Setting.set.SaveUserSetting();
    }

    public void PlayCursor()
    {
        if (!sfx2.isPlaying)
            sfx1.Play();
    }

    public void PlayClk()
    {
        Sfx2Play(clk);
    }

    public void PlayCancel()
    {
        Sfx2Play(cancel);
    }

    public void PlayBtCursor(int i)
    {
        if (bt[i].interactable)
            PlayCursor();
    }

    public void PlaySelBtCursor(int i)
    {
        if (selBt[i].interactable)
            PlayCursor();
    }

    private void Sfx2Play(AudioClip clip)
    {
        if (sfx1.isPlaying)
            sfx1.Stop();

        if (sfx2.clip != clip)
            sfx2.clip = clip;

        sfx2.Play();
    }
}
